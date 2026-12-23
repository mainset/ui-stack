// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { click, press, render } from '../../../../../test/dom.js';
import { Field } from '../../../stateless/Field/index.mjs';
import type { NumberInputProps } from '../NumberInput.js';
import { NumberInput } from '../NumberInput.js';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

const input = () =>
  document.querySelector<HTMLInputElement>('[role="spinbutton"]')!;
const button = (label: string) =>
  document.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
const submitted = () =>
  Object.fromEntries(new FormData(document.querySelector('form')!));

function type(text: string) {
  React.act(() => {
    input().focus();
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(input(), text);
    input().dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function blur() {
  React.act(() => input().blur());
}

function pointer(target: Element, eventType: string) {
  React.act(() => {
    target.dispatchEvent(
      new MouseEvent(eventType, { bubbles: true, cancelable: true }),
    );
  });
}

function renderInForm(props: NumberInputProps) {
  ({ unmount } = render(
    <form>
      <NumberInput name="amount" nmbLocale="de" {...props} />
      <button type="reset">Reset</button>
    </form>,
  ));
}

describe('NumberInput', () => {
  it('is a spinbutton telling its number, range and text', () => {
    renderInForm({
      nmbDefaultValue: 1250,
      nmbMin: 0,
      nmbMax: 5000,
      nmbFormatOptions: { style: 'unit', unit: 'gigabyte' },
    });

    expect(input().value).toBe('1.250\u00a0GB');
    expect(input().getAttribute('aria-valuenow')).toBe('1250');
    expect(input().getAttribute('aria-valuemin')).toBe('0');
    expect(input().getAttribute('aria-valuemax')).toBe('5000');
    expect(input().getAttribute('aria-valuetext')).toBe('1.250\u00a0GB');
    expect(input().inputMode).toBe('numeric');
    expect(submitted()).toEqual({ amount: '1250' });
  });

  it('puts what was typed in order when the field is left', () => {
    const onValueChange = vi.fn();
    renderInForm({
      nmbStep: 0.01,
      nmbMax: 2000,
      nmbOnValueChange: onValueChange,
    });

    type('1250,5');
    expect(input().value).toBe('1250,5');
    expect(onValueChange).not.toHaveBeenCalled();

    blur();
    expect(input().value).toBe('1.250,5');
    expect(onValueChange.mock.calls).toEqual([[1250.5]]);
    expect(submitted()).toEqual({ amount: '1250.5' });

    // out of range: the nearest number in it
    type('9999');
    blur();
    expect(submitted()).toEqual({ amount: '2000' });

    // not a number: the one before
    type('viel');
    blur();
    expect(input().value).toBe('2.000');

    type('');
    blur();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(submitted()).toEqual({ amount: '' });
  });

  it('Enter takes the typed number and lets the form submit', () => {
    renderInForm({});
    type('12');
    expect(press(input(), 'Enter').defaultPrevented).toBe(false);
    expect(submitted()).toEqual({ amount: '12' });
  });

  it('steps by keyboard, from what is typed, inside the range', () => {
    renderInForm({ nmbDefaultValue: 5, nmbMin: 1, nmbMax: 30 });
    const pressed = (key: string) => {
      expect(press(input(), key).defaultPrevented).toBe(true);
      return input().value;
    };

    expect(pressed('ArrowUp')).toBe('6');
    expect(pressed('ArrowDown')).toBe('5');
    expect(pressed('PageUp')).toBe('15');
    expect(pressed('End')).toBe('30');
    expect(pressed('ArrowUp')).toBe('30');
    expect(pressed('Home')).toBe('1');

    type('7');
    expect(pressed('ArrowUp')).toBe('8');
  });

  it('Home / End stay with the caret when there is no limit to go to', () => {
    renderInForm({ nmbDefaultValue: 5 });
    expect(press(input(), 'Home').defaultPrevented).toBe(false);
    expect(press(input(), 'End').defaultPrevented).toBe(false);
  });

  it('adds decimals without floating-point noise', () => {
    renderInForm({ nmbDefaultValue: 0.1, nmbStep: 0.1 });
    press(input(), 'ArrowUp');
    press(input(), 'ArrowUp');
    expect(submitted()).toEqual({ amount: '0.3' });
  });

  it('is controlled by nmbValue', () => {
    const onValueChange = vi.fn();
    renderInForm({ nmbValue: 5, nmbOnValueChange: onValueChange });
    click(button('Increase'));
    expect(onValueChange).toHaveBeenCalledWith(6);
    expect(input().value).toBe('5');
  });

  it('goes back to its first value with the form', () => {
    renderInForm({ nmbDefaultValue: 5 });
    press(input(), 'ArrowUp');
    type('99');
    React.act(() => document.querySelector('form')!.reset());
    expect(input().value).toBe('5');
    expect(submitted()).toEqual({ amount: '5' });
  });

  it('works in a Field', () => {
    ({ unmount } = render(
      <Field fldLabel="Replicas" fldError="Too many" fldIsRequired>
        <NumberInput />
      </Field>,
    ));
    expect(document.querySelector('label')!.htmlFor).toBe(input().id);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().required).toBe(true);
    expect(button('Increase').getAttribute('aria-controls')).toBe(input().id);
  });

  it('can not be changed when disabled or read-only', () => {
    renderInForm({ nmbDefaultValue: 5, disabled: true });
    expect(button('Increase').disabled).toBe(true);
    expect(submitted()).toEqual({});
    unmount();

    renderInForm({ nmbDefaultValue: 5, readOnly: true });
    expect(button('Increase')).toBeNull();
    press(input(), 'ArrowUp');
    expect(submitted()).toEqual({ amount: '5' });
  });
});

// Frame by frame, so each step is rendered before the next one, as on a page
function wait(ms: number) {
  for (let passed = 0; passed < ms; passed += 20)
    React.act(() => vi.advanceTimersByTime(20));
}

describe('NumberInput buttons', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('a click steps once; at the limit the button is disabled', () => {
    renderInForm({ nmbDefaultValue: 2, nmbMax: 3 });
    const increase = button('Increase');
    pointer(increase, 'pointerdown');
    pointer(increase, 'pointerup');
    click(increase);

    expect(input().value).toBe('3');
    expect(increase.disabled).toBe(true);
    expect(button('Decrease').disabled).toBe(false);
    expect(increase.tabIndex).toBe(-1);
  });

  it('a held button counts until it is released, or the limit', () => {
    renderInForm({ nmbDefaultValue: 0, nmbMax: 50 });
    const increase = button('Increase');

    pointer(increase, 'pointerdown');
    wait(300);
    expect(input().value).toBe('0');

    wait(400);
    const counted = Number(input().value);
    expect(counted).toBeGreaterThan(3);

    // the click that ends the hold isn't one more step
    pointer(increase, 'pointerup');
    click(increase);
    wait(1000);
    expect(input().value).toBe(String(counted));

    pointer(increase, 'pointerdown');
    wait(5000);
    expect(input().value).toBe('50');

    // stopped for good, though the disabled button never told it was released
    press(input(), 'ArrowDown');
    wait(1000);
    expect(input().value).toBe('49');
  });
});
