// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byRole, byText, click, render } from '../../../../../test/dom.js';
import { Field } from '../../../stateless/Field/index.mjs';
import { FileUpload } from '../FileUpload.js';
import { formatFileSize } from '../format-file-size.mjs';
import { sortFiles } from '../sort-files.mjs';

const file = (name: string, type = '', size = 10) => {
  const created = new File(['x'], name, { type });
  Object.defineProperty(created, 'size', { value: size });
  return created;
};

const PDF = file('contract.pdf', 'application/pdf');
const PNG = file('scan.PNG', 'image/png');
const LARGE_PDF = file('archive.pdf', 'application/pdf', 6_000_000);

describe('sortFiles', () => {
  it.each([
    ['.pdf', ['contract.pdf']],
    ['.png', ['scan.PNG']],
    ['image/*', ['scan.PNG']],
    ['application/pdf, image/png', ['contract.pdf', 'scan.PNG']],
    [undefined, ['contract.pdf', 'scan.PNG']],
  ])('accept="%s" takes %o', (accept, names) => {
    const { accepted, rejections } = sortFiles([PDF, PNG], {
      accept,
      isMultiple: true,
    });
    expect(accepted.map(({ name }) => name)).toEqual(names);
    expect(rejections.every(({ reason }) => reason === 'type')).toBe(true);
  });

  it('tells why a file is refused: its type, its size, one too many', () => {
    expect(
      sortFiles([PNG, LARGE_PDF, PDF, PDF], {
        accept: '.pdf',
        maxSize: 5_000_000,
      }),
    ).toEqual({
      accepted: [PDF],
      rejections: [
        { file: PNG, reason: 'type' },
        { file: LARGE_PDF, reason: 'size' },
        { file: PDF, reason: 'count' },
      ],
    });
  });
});

it('formatFileSize', () => {
  expect(
    [0, 512, 340_400, 1_240_000, 999_800, 12_600_000, 3e9].map((bytes) =>
      formatFileSize(bytes, 'en'),
    ),
  ).toEqual(['0 kB', '0.5 kB', '340 kB', '1.2 MB', '1 MB', '13 MB', '3 GB']);
  expect(formatFileSize(1_240_000, 'de')).toBe('1,2 MB');
});

describe('FileUpload', () => {
  let unmount: () => void = () => undefined;
  const input = () => document.querySelector('input')!;
  const zone = () => document.querySelector('label.ms-file-upload')!;
  const submittedNames = () =>
    new FormData(document.querySelector('form')!)
      .getAll('contract')
      .map((entry) => (entry as File).name);

  // NOTE: jsdom has no DataTransfer, and `files` of an input takes only a real FileList
  const toFileList = (files: File[]) => {
    const list = Object.create(FileList.prototype) as FileList;
    Object.defineProperties(list, {
      length: { value: files.length },
      item: { value: (index: number) => files[index] ?? null },
      [Symbol.iterator]: { value: () => files[Symbol.iterator]() },
    });
    files.forEach((entry, index) =>
      Object.defineProperty(list, index, { value: entry }),
    );
    return list;
  };

  const setNativeFiles = (list: FileList) =>
    Object.defineProperty(input(), 'files', {
      value: list,
      writable: true,
      configurable: true,
    });

  function choose(files: File[]) {
    setNativeFiles(toFileList(files));
    React.act(() => {
      input().dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function drag(eventType: string, files: File[]) {
    const event = new Event(eventType, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', {
      value: { types: ['Files'], files: toFileList(files) },
    });
    React.act(() => {
      input().dispatchEvent(event);
    });
    return event;
  }

  beforeEach(() => {
    vi.stubGlobal(
      'DataTransfer',
      class {
        added: File[] = [];
        items = { add: (added: File) => this.added.push(added) };

        get files() {
          return toFileList(this.added);
        }
      },
    );
  });

  afterEach(() => {
    unmount();
    vi.unstubAllGlobals();
  });

  it('is a native file input in a Field, named by the label and the zone', () => {
    ({ unmount } = render(
      <Field fldLabel="Contract" fldError="Too large" fldIsRequired>
        <FileUpload name="contract" accept=".pdf" fluHint="PDF, up to 5 MB" />
      </Field>,
    ));

    expect(input().type).toBe('file');
    expect(input().accept).toBe('.pdf');
    expect(input().required).toBe(true);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect([...input().labels!].map((label) => label.textContent)).toEqual([
      'Contract',
      'Choose a file or drop it herePDF, up to 5 MB',
    ]);
  });

  it('with a name, the input keeps the files that fit, and names them', () => {
    const onFilesAdd = vi.fn();
    const onFilesReject = vi.fn();
    ({ unmount } = render(
      <form>
        <FileUpload
          name="contract"
          accept=".pdf"
          fluOnFilesAdd={onFilesAdd}
          fluOnFilesReject={onFilesReject}
        />
      </form>,
    ));

    choose([PNG, PDF]);
    expect([...input().files!]).toEqual([PDF]);
    expect(onFilesAdd).toHaveBeenCalledWith([PDF]);
    expect(onFilesReject).toHaveBeenCalledWith([{ file: PNG, reason: 'type' }]);
    expect(byText('contract.pdf')).toBeDefined();

    React.act(() => document.querySelector('form')!.reset());
    expect(byText('contract.pdf')).toBeUndefined();
  });

  it('without a name, the files are the app’s and the input is emptied', () => {
    const onFilesAdd = vi.fn();
    ({ unmount } = render(
      <form>
        <FileUpload multiple fluOnFilesAdd={onFilesAdd} />
      </form>,
    ));
    const setValue = vi.spyOn(input(), 'value', 'set');

    choose([PDF, PNG]);
    expect(onFilesAdd).toHaveBeenCalledWith([PDF, PNG]);
    expect(setValue).toHaveBeenCalledWith('');
    expect(submittedNames()).toEqual([]);
    expect(byText('contract.pdf')).toBeUndefined();
  });

  it('takes dropped files, highlighted while they are over it', () => {
    const onFilesReject = vi.fn();
    ({ unmount } = render(
      <FileUpload name="contract" fluOnFilesReject={onFilesReject} />,
    ));

    expect(drag('dragover', []).defaultPrevented).toBe(true);
    expect(zone().hasAttribute('data-dragging')).toBe(true);
    drag('dragleave', []);
    expect(zone().hasAttribute('data-dragging')).toBe(false);

    setNativeFiles(toFileList([]));
    drag('dragover', []);
    drag('drop', [PDF, PNG]);
    expect(zone().hasAttribute('data-dragging')).toBe(false);
    expect([...input().files!]).toEqual([PDF]);
    expect(onFilesReject).toHaveBeenCalledWith([
      { file: PNG, reason: 'count' },
    ]);
  });
});

describe('FileUpload.Item', () => {
  let unmount: () => void = () => undefined;
  afterEach(() => unmount());

  it('shows the size and the progress, named by the file', () => {
    const onRemove = vi.fn();
    ({ unmount } = render(
      <FileUpload.List aria-label="Files">
        <FileUpload.Item
          fluName="contract.pdf"
          fluSize={1_240_000}
          fluProgress={64}
          fluLocale="en"
          fluOnRemove={onRemove}
        />
      </FileUpload.List>,
    ));

    expect(byText('1.2 MB · 64%')).toBeDefined();
    const progress = byRole('progressbar')!;
    expect(progress.getAttribute('aria-valuenow')).toBe('64');
    const nameOf = (element: Element) =>
      element
        .getAttribute('aria-labelledby')!
        .split(' ')
        .map((id) => document.getElementById(id)!)
        .map((label) => label.getAttribute('aria-label') ?? label.textContent)
        .join(' ');
    expect(nameOf(progress)).toBe('contract.pdf');

    const button = document.querySelector('button')!;
    expect(nameOf(button)).toBe('Remove contract.pdf');
    click(button);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('an error takes the place of the progress', () => {
    ({ unmount } = render(
      <FileUpload.List>
        <FileUpload.Item
          fluName="contract.pdf"
          fluProgress={64}
          fluError="The connection was lost"
        />
      </FileUpload.List>,
    ));
    expect(byRole('progressbar')).toBeNull();
    expect(byRole('alert')!.textContent).toBe('The connection was lost');
  });
});
