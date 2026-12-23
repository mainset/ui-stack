// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { render } from '../../../../../test/dom.js';
import { Field } from '../../../stateless/Field/index.mjs';
import { OneTimeCodeInput } from '../OneTimeCodeInput.js';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

const input = () => document.querySelector('input')!;
const cells = () => [
  ...document.querySelectorAll<HTMLElement>('.ms-one-time-code__cell'),
];
const shown = () => cells().map((cell) => cell.textContent || '_');
const active = () =>
  cells().flatMap((cell, index) => ('active' in cell.dataset ? [index] : []));

/** What typing or pasting does: the text replaces the selection, the caret moves after it */
function insert(text: string) {
  React.act(() => {
    input().focus();
    const { value, selectionStart, selectionEnd } = input();
    const before = value.slice(0, selectionStart!) + text;
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input(), before + value.slice(selectionEnd!));
    input().setSelectionRange(before.length, before.length);
    input().dispatchEvent(new Event('input', { bubbles: true }));
  });
}

/** What an arrow key or Backspace leaves behind: a collapsed caret */
function moveCaret(position: number) {
  React.act(() => {
    input().setSelectionRange(position, position);
    document.dispatchEvent(new Event('selectionchange'));
  });
  // NOTE: the browser reports the selection the component makes of it as well
  React.act(() => {
    document.dispatchEvent(new Event('selectionchange'));
  });
}

const selection = () => [input().selectionStart, input().selectionEnd];

describe('OneTimeCodeInput', () => {
  it('is one real input for the whole code, the cells only drawn', () => {
    const html = renderToStaticMarkup(
      <OneTimeCodeInput name="code" otcLength={4} otcDefaultValue="12" />,
    );

    expect(html.match(/<input/g)).toHaveLength(1);
    expect(html).toContain('autoComplete="one-time-code"');
    expect(html).toContain('inputMode="numeric"');
    expect(html.match(/ms-one-time-code__cell"/g)).toHaveLength(4);
    expect(html.match(/<span aria-hidden="true"/g)).toHaveLength(4);
    expect(html).toMatch(/^<div dir="ltr"/);
  });

  it('cleans pasted text and tells when the code is whole', () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    ({ unmount } = render(
      <form>
        <OneTimeCodeInput
          name="code"
          otcOnValueChange={onValueChange}
          otcOnComplete={onComplete}
        />
      </form>,
    ));

    insert('12');
    expect(shown().join('')).toBe('12____');
    expect(onComplete).not.toHaveBeenCalled();

    insert(' 3-456 789');
    expect(shown().join('')).toBe('123456');
    expect(onValueChange).toHaveBeenLastCalledWith('123456');
    expect(onComplete.mock.calls).toEqual([['123456']]);
    expect(new FormData(document.querySelector('form')!).get('code')).toBe(
      '123456',
    );

    React.act(() => document.querySelector('form')!.reset());
    expect(input().value).toBe('');
  });

  it('takes letters only when told to', () => {
    ({ unmount } = render(<OneTimeCodeInput otcCharacters="alphanumeric" />));
    insert('9f-3k');
    expect(input().value).toBe('9f3k');
    expect(input().inputMode).toBe('text');
  });

  it('is invalid until it is whole', () => {
    ({ unmount } = render(<OneTimeCodeInput required />));
    insert('123');
    expect(input().validity.patternMismatch).toBe(true);
    insert('456');
    expect(input().validity.valid).toBe(true);
  });

  it('the caret is in the first empty cell, or on the character it replaces', () => {
    ({ unmount } = render(<OneTimeCodeInput otcLength={4} />));
    insert('123');
    expect(active()).toEqual([3]);

    // back over the characters, one cell at a time
    moveCaret(2);
    expect([active(), selection()]).toEqual([[2], [2, 3]]);
    moveCaret(2);
    expect([active(), selection()]).toEqual([[1], [1, 2]]);
    // and forward
    moveCaret(2);
    expect([active(), selection()]).toEqual([[2], [2, 3]]);

    insert('9');
    expect(input().value).toBe('129');
    expect(active()).toEqual([3]);

    insert('4');
    expect([active(), selection()]).toEqual([[3], [3, 4]]);
  });

  it('a character the code can not have never erases another', () => {
    ({ unmount } = render(<OneTimeCodeInput otcDefaultValue="123456" />));
    React.act(() => input().focus());
    const typed = new KeyboardEvent('keypress', {
      bubbles: true,
      cancelable: true,
    });
    // NOTE: where React reads the character from in jsdom
    Object.defineProperty(typed, 'which', { value: 'x'.charCodeAt(0) });
    React.act(() => {
      input().dispatchEvent(typed);
    });
    expect(typed.defaultPrevented).toBe(true);
  });

  it('is controlled by otcValue', () => {
    const onValueChange = vi.fn();
    ({ unmount } = render(
      <OneTimeCodeInput otcValue="12" otcOnValueChange={onValueChange} />,
    ));
    insert('3');
    expect(onValueChange).toHaveBeenCalledWith('123');
    expect(shown().join('')).toBe('12____');
  });

  it('works in a Field', () => {
    ({ unmount } = render(
      <Field fldLabel="Code" fldError="Wrong code" fldIsRequired>
        <OneTimeCodeInput />
      </Field>,
    ));
    expect(document.querySelector('label')!.htmlFor).toBe(input().id);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().required).toBe(true);
  });
});
