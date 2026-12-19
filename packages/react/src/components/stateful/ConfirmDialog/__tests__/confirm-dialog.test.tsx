// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { byRole, byText, click, render } from '../../../../../test/dom.js';
import { MainSetProvider } from '../../../../containers/MainSetContext/MainSetProvider.js';
import { ConfirmDialog, type ConfirmDialogProps } from '../index.mjs';

let unmount: () => void = () => undefined;

afterEach(() => unmount());

const setup = (props: Partial<ConfirmDialogProps> = {}) => {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const element = (next: Partial<ConfirmDialogProps> = {}) => (
    <MainSetProvider>
      <ConfirmDialog
        cfmIsOpen
        cfmTitle="Delete the project?"
        cfmConfirmLabel="Delete"
        cfmOnConfirm={onConfirm}
        cfmOnCancel={onCancel}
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
    onCancel,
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
  it('is an alertdialog named by its question; confirm submits, cancel cancels', () => {
    const { onConfirm, onCancel } = setup();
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

    click(byText('Cancel')!.closest('button')!);
    expect(onCancel).toHaveBeenCalledTimes(1);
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

  it('while pending: shows why it failed, keeps cancel off and the action from running twice', () => {
    const { onConfirm, onCancel, rerender } = setup();
    rerender({ cfmIsPending: true });
    expect(byText('Cancel')!.closest('button')!.disabled).toBe(true);
    click(byText('Delete')!.closest('button')!);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();

    rerender({ cfmIsPending: false, cfmError: 'The project is in use' });
    const error = byText('The project is in use')!.closest('.ms-alert')!;
    expect(error.className).toContain('ms-tone-error');
    expect(byText('Cancel')!.closest('button')!.disabled).toBe(false);
  });
});
