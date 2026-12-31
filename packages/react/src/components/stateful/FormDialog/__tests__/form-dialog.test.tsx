// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  byRole,
  byText,
  click,
  nextFrame,
  press,
  render,
  typeText,
} from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { FormDialog, type FormDialogProps } from '../index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

const setup = (props: Partial<FormDialogProps> = {}) => {
  const onSubmit = vi.fn<(form: FormData) => unknown>();
  const onOpenChange = vi.fn();
  const element = (next: Partial<FormDialogProps> = {}) => (
    <MainSetProvider>
      <FormDialog
        fdlgIsOpen
        fdlgOnOpenChange={onOpenChange}
        fdlgOnSubmit={onSubmit}
        fdlgTitle="Rename the project"
        fdlgSubmitLabel="Rename"
        {...props}
        {...next}
      >
        <input name="name" aria-label="Name" defaultValue="storefront" />
      </FormDialog>
    </MainSetProvider>
  );
  const view = render(element());
  unmount = view.unmount;

  return {
    onSubmit,
    onOpenChange,
    rerender: (next: Partial<FormDialogProps>) => view.rerender(element(next)),
  };
};

const buttonOf = (name: string) =>
  [...document.querySelectorAll('button')].find(
    (button) =>
      button.getAttribute('aria-label') === name || button.textContent === name,
  )!;
const nameField = () =>
  document.querySelector<HTMLInputElement>('input[name="name"]')!;
// A promise to settle by hand, as a call that is on its way
const deferred = () => {
  let resolve: () => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });

  return { promise, resolve, reject };
};

describe('FormDialog', () => {
  it('is a dialog named by its title; submitting gives what was typed', () => {
    const { onSubmit, onOpenChange } = setup();
    const dialog = byRole('dialog')!;
    expect(dialog.getAttribute('aria-labelledby')).toBe(
      dialog.querySelector('h2')!.id,
    );
    expect(dialog.querySelector('h2')!.textContent).toBe('Rename the project');

    typeText(nameField(), 'shop');
    click(buttonOf('Rename'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(Object.fromEntries(onSubmit.mock.calls[0]![0])).toEqual({
      name: 'shop',
    });
    // It returned nothing: closing is the app's
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('asks to close with Cancel, the × and Escape', () => {
    const { onOpenChange } = setup();

    click(buttonOf('Cancel'));
    click(buttonOf('Close'));
    press(document, 'Escape');
    expect(onOpenChange.mock.calls).toEqual([[false], [false], [false]]);
  });

  it('says its own texts in the words it’s given', () => {
    setup({ fdlgCancelLabel: 'Zrušit', fdlgCloseLabel: 'Zavřít' });

    expect(buttonOf('Zrušit')).toBeDefined();
    expect(buttonOf('Zavřít')).toBeDefined();
    expect(buttonOf('Cancel')).toBeUndefined();
    expect(buttonOf('Close')).toBeUndefined();
  });

  it('waits for the promise of the call: nothing closes it, nothing sends it twice', async () => {
    const call = deferred();
    const { onSubmit, onOpenChange } = setup();
    onSubmit.mockReturnValue(call.promise);

    const submit = buttonOf('Rename');
    submit.focus();
    click(submit);
    expect(submit.getAttribute('aria-busy')).toBe('true');
    expect(buttonOf('Cancel').disabled).toBe(true);
    expect(buttonOf('Close').disabled).toBe(true);
    expect(document.activeElement).toBe(submit);

    press(document, 'Escape');
    click(document.querySelector('.ms-backdrop')!);
    // Enter in a field
    React.act(() => nameField().form!.requestSubmit());
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    await React.act(async () => call.resolve());
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(submit.hasAttribute('aria-busy')).toBe(false);
  });

  it('stays open when the call fails: why, above the fields, with what was typed kept', async () => {
    const { onSubmit, onOpenChange, rerender } = setup();
    onSubmit.mockRejectedValue(new Error('This name is taken'));
    typeText(nameField(), 'shop');

    await React.act(async () => buttonOf('Rename').click());
    expect(byRole('alert')!.textContent).toBe(
      'Something went wrong. Try again.',
    );
    // Above: the first of what is in the body
    expect(
      [...document.querySelectorAll('[role="alert"], input')].map(
        (node) => node.tagName,
      ),
    ).toEqual(['DIV', 'INPUT']);
    expect(nameField().value).toBe('shop');
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender({ fdlgGetErrorText: (error) => (error as Error).message });
    await React.act(async () => buttonOf('Rename').click());
    expect(byRole('alert')!.textContent).toBe('This name is taken');

    // A cancelled step isn't a failure
    rerender({ fdlgGetErrorText: () => null });
    await React.act(async () => buttonOf('Rename').click());
    expect(byRole('alert')).toBeNull();
  });

  it('forgets the failure when it is opened again', async () => {
    const { onSubmit, rerender } = setup();
    onSubmit.mockRejectedValue(new Error('503'));
    await React.act(async () => buttonOf('Rename').click());
    expect(byRole('alert')).not.toBeNull();

    rerender({ fdlgIsOpen: false });
    rerender({ fdlgIsOpen: true });
    expect(byRole('dialog')).not.toBeNull();
    expect(byRole('alert')).toBeNull();
  });

  it('brings the failure into view after each try, and leaves the scroll alone while typing', () => {
    const { rerender } = setup({ fdlgIsPending: false });
    const body = document.querySelector('.ms-dialog__body')!;
    const failed = { fdlgIsPending: false, fdlgError: <b>Taken</b> };
    const scrolled = () => {
      body.scrollTop = 200;
    };

    scrolled();
    rerender({ fdlgIsPending: true });
    rerender(failed);
    expect(body.scrollTop).toBe(0);

    // Rendered again with the same failure, as when a field changes
    scrolled();
    rerender({ ...failed, fdlgError: <b>Taken</b> });
    expect(body.scrollTop).toBe(200);

    rerender({ ...failed, fdlgIsPending: true });
    rerender(failed);
    expect(body.scrollTop).toBe(0);
  });

  it('leaves pending, the error and closing to an app that keeps them', async () => {
    const { onSubmit, onOpenChange, rerender } = setup({
      fdlgIsPending: false,
    });
    // It caught its own failure, so the promise is fulfilled
    onSubmit.mockResolvedValue(undefined);
    await React.act(async () => buttonOf('Rename').click());
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender({ fdlgIsPending: true });
    expect(buttonOf('Cancel').disabled).toBe(true);
    press(document, 'Escape');
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender({
      fdlgErrorTitle: 'Not renamed',
      fdlgError: 'This name is taken',
    });
    expect(byText('Not renamed').closest('[role="alert"]')).toBe(
      byText('This name is taken').closest('[role="alert"]'),
    );
  });

  it('has nothing to submit yet: the button is off, and Enter does nothing', () => {
    const { onSubmit } = setup({ fdlgIsSubmitDisabled: true });

    expect(buttonOf('Rename').disabled).toBe(true);
    React.act(() => nameField().form!.requestSubmit());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('as an alertdialog: no ×, and a click beside it doesn’t close it', async () => {
    const { onOpenChange } = setup({ fdlgRole: 'alertdialog' });
    await nextFrame();

    expect(byRole('alertdialog')).not.toBeNull();
    expect(buttonOf('Close')).toBeUndefined();
    click(document.querySelector('.ms-backdrop')!);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('passes native attributes on to its form', () => {
    setup({ id: 'rename', autoComplete: 'off', className: 'mine' });

    const { form } = nameField();
    expect(form!.id).toBe('rename');
    expect(form!.getAttribute('autocomplete')).toBe('off');
    expect(form!.classList.contains('mine')).toBe(true);
    expect(form!.classList.contains('ms-dialog__form')).toBe(true);
  });
});
