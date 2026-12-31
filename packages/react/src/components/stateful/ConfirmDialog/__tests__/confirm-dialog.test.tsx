// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { byRole, byText, click, render } from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { ConfirmDialog, type ConfirmDialogProps } from '../index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

const setup = (props: Partial<ConfirmDialogProps> = {}) => {
  const onConfirm = vi.fn<() => unknown>();
  const onOpenChange = vi.fn();
  const element = (next: Partial<ConfirmDialogProps> = {}) => (
    <MainSetProvider>
      <ConfirmDialog
        cfmIsOpen
        cfmTitle="Delete the project?"
        cfmConfirmLabel="Delete"
        cfmOnConfirm={onConfirm}
        cfmOnOpenChange={onOpenChange}
        {...props}
        {...next}
      >
        It can’t be undone.
      </ConfirmDialog>
    </MainSetProvider>
  );
  const view = render(element());
  unmount = view.unmount;

  return {
    onConfirm,
    onOpenChange,
    rerender: (next: Partial<ConfirmDialogProps>) =>
      view.rerender(element(next)),
  };
};

// The input's native setter, so React sees the change
const type = (input: HTMLInputElement, value: string) =>
  React.act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

describe('ConfirmDialog', () => {
  it('is an alertdialog named by its question; confirm submits, cancel asks to close', () => {
    const { onConfirm, onOpenChange } = setup();
    const dialog = byRole('alertdialog')!;
    expect(dialog.getAttribute('aria-labelledby')).toBe(
      dialog.querySelector('h2')!.id,
    );
    expect(dialog.textContent).toContain('It can’t be undone.');

    const confirm = byText('Delete')!.closest('button')!;
    expect(confirm.getAttribute('type')).toBe('submit');
    expect(confirm.className).toContain('ms-tone-error');
    click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    // It returned nothing: closing is the app's
    expect(onOpenChange).not.toHaveBeenCalled();

    click(byText('Cancel')!.closest('button')!);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('waits for the typed name before it lets the action run', () => {
    const { onConfirm } = setup({ cfmTypeToConfirm: 'acme' });
    const confirm = byText('Delete')!.closest('button')!;
    const input = byRole('alertdialog')!.querySelector('input')!;
    expect(byText('Type “acme” to confirm')).not.toBeNull();
    expect(confirm.disabled).toBe(true);

    type(input, 'acm');
    expect(confirm.disabled).toBe(true);
    type(input, 'acme ');
    expect(confirm.disabled).toBe(false);
    click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('asks for the name again when it is opened again', () => {
    const { rerender } = setup({ cfmTypeToConfirm: 'acme' });
    type(byRole('alertdialog')!.querySelector('input')!, 'acme');
    expect(byText('Delete')!.closest('button')!.disabled).toBe(false);

    rerender({ cfmIsOpen: false });
    rerender({ cfmIsOpen: true });
    expect(byRole('alertdialog')!.querySelector('input')!.value).toBe('');
    expect(byText('Delete')!.closest('button')!.disabled).toBe(true);
  });

  it('says its own texts in the words it’s given', () => {
    setup({
      cfmCancelLabel: 'Zrušit',
      cfmTypeToConfirm: 'acme',
      cfmTypeToConfirmLabel: 'Pro potvrzení napište acme',
    });

    expect(byText('Zrušit')).toBeDefined();
    expect(byText('Pro potvrzení napište acme')).toBeDefined();
    expect(byText('Cancel')).toBeUndefined();
    expect(byText('Type “acme” to confirm')).toBeUndefined();
  });

  it('while pending: shows why it failed, keeps cancel off and the action from running twice', () => {
    const { onConfirm, onOpenChange, rerender } = setup();
    rerender({ cfmIsPending: true });
    expect(byText('Cancel')!.closest('button')!.disabled).toBe(true);
    click(byText('Delete')!.closest('button')!);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender({ cfmIsPending: false, cfmError: 'The project is in use' });
    const error = byText('The project is in use')!.closest('.ms-alert')!;
    expect(error.className).toContain('ms-tone-error');
    expect(byText('Cancel')!.closest('button')!.disabled).toBe(false);
  });

  it('waits for the promise of the action: pending, then asks to close', async () => {
    let finish: () => void = () => undefined;
    const { onConfirm, onOpenChange } = setup();
    onConfirm.mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );

    const confirm = byText('Delete')!.closest('button')!;
    confirm.focus();
    click(confirm);
    expect(confirm.getAttribute('aria-busy')).toBe('true');
    expect(byText('Cancel')!.closest('button')!.disabled).toBe(true);
    // The focus stays on it, and a second click does nothing
    expect(document.activeElement).toBe(confirm);
    click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    await React.act(async () => finish());
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(confirm.hasAttribute('aria-busy')).toBe(false);
  });

  it('leaves closing to an app that keeps pending and the error itself', async () => {
    const { onConfirm, onOpenChange } = setup({
      cfmIsPending: false,
      cfmError: null,
    });
    // It caught its own failure, so the promise is fulfilled
    onConfirm.mockResolvedValue(undefined);
    await React.act(async () => byText('Delete')!.closest('button')!.click());
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('stays open and tells why the action failed, in its words or yours', async () => {
    const { onConfirm, onOpenChange, rerender } = setup();
    onConfirm.mockRejectedValue(new Error('409'));
    const confirm = byText('Delete')!.closest('button')!;

    await React.act(async () => confirm.click());
    expect(byRole('alert')!.textContent).toBe(
      'Something went wrong. Try again.',
    );
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender({
      cfmGetErrorText: (error) => `Not deleted: ${(error as Error).message}`,
    });
    await React.act(async () => confirm.click());
    expect(byRole('alert')!.textContent).toBe('Not deleted: 409');

    // A cancelled step isn't a failure
    rerender({ cfmGetErrorText: () => null });
    await React.act(async () => confirm.click());
    expect(byRole('alert')).toBeNull();
  });
});
