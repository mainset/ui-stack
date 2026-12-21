// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { at, render } from '../../../../../test/dom.js';
import { RecoveryCodes } from '../index.mjs';

const writeText = vi.fn<(text: string) => Promise<void>>();

// NOTE: jsdom has no Clipboard API, nor object URLs
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText },
});
const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:codes');
const revokeObjectURL = vi.fn<(url: string) => void>();
Object.assign(URL, { createObjectURL, revokeObjectURL });

const CODES = ['abcde-fghij', 'klmno-pqrst', 'uvwxy-z0123'];

let unmount: () => void = () => undefined;

afterEach(() => {
  unmount();
  vi.useRealTimers();
});

describe('RecoveryCodes', () => {
  it('lists the codes in order, as mono code in a named, numbered list', () => {
    let container: HTMLElement;
    ({ container, unmount } = render(
      <RecoveryCodes rccCodes={CODES} rccLabel="Your recovery codes" />,
    ));

    const list = container.querySelector('ol')!;
    expect(list.className).toBe('ms-code-list');
    expect(list.getAttribute('aria-label')).toBe('Your recovery codes');
    const items = [...list.querySelectorAll('li')];
    expect(items.map((item) => item.className)).toEqual(
      CODES.map(() => 'ms-code-list__item'),
    );
    expect(items.map((item) => item.textContent)).toEqual(CODES);
    expect(at(items, 0).querySelector('code')!.getAttribute('translate')).toBe(
      'no',
    );
  });

  it('copies all the codes, one per line', async () => {
    writeText.mockResolvedValue(undefined);
    let container: HTMLElement;
    ({ container, unmount } = render(<RecoveryCodes rccCodes={CODES} />));

    const copy = at([...container.querySelectorAll('button')], 0);
    expect(copy.textContent).toBe('Copy all');
    await React.act(async () => copy.click());
    expect(writeText).toHaveBeenCalledWith(CODES.join('\n'));
  });

  it('downloads a text file made in the page: the intro, then one code per line', async () => {
    vi.useFakeTimers();
    const onDownload = vi.fn();
    const clicked: HTMLAnchorElement[] = [];
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        clicked.push(this);
      });
    let container: HTMLElement;
    ({ container, unmount } = render(
      <RecoveryCodes
        rccCodes={CODES}
        rccFileName="mainset-recovery-codes.txt"
        rccFileIntro="mainset recovery codes. Each works once."
        rccDownloadLabel="Download .txt"
        rccOnDownload={onDownload}
      />,
    ));

    const download = at([...container.querySelectorAll('button')], 1);
    expect(download.textContent).toBe('Download .txt');
    React.act(() => download.click());

    const link = at(clicked, 0);
    expect(link.download).toBe('mainset-recovery-codes.txt');
    expect(link.href).toBe('blob:codes');
    // The link was only there for the click
    expect(link.isConnected).toBe(false);
    const blob = createObjectURL.mock.calls[0]![0];
    expect(blob.type).toBe('text/plain;charset=utf-8');
    expect(await blob.text()).toBe(
      ['mainset recovery codes. Each works once.', '', ...CODES, ''].join(
        '\r\n',
      ),
    );
    expect(onDownload).toHaveBeenCalledOnce();

    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:codes');
    click.mockRestore();
  });
});
