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
} from '../../../../../test/dom.js';
import { Field } from '../../../stateless/Field/index.mjs';
import type { DatePickerProps } from '../DatePicker.js';
import { DatePicker } from '../DatePicker.js';

let unmount: () => void = () => undefined;
afterEach(() => unmount());

const input = () => document.querySelector<HTMLInputElement>('.ms-input')!;
const button = (label: string) =>
  document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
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

function leave() {
  React.act(() => input().blur());
}

function show(props: DatePickerProps = {}) {
  ({ unmount } = render(
    <form>
      <DatePicker name="due" dtpLocale="de" {...props} />
      <button type="reset">Reset</button>
    </form>,
  ));
}

describe('DatePicker', () => {
  it('shows the day in its locale and submits it as ISO', () => {
    show({ dtpDefaultValue: '2026-12-23' });

    expect(input().value).toBe('23.12.2026');
    expect(input().placeholder).toBe('DD.MM.YYYY');
    expect(submitted()).toEqual({ due: '2026-12-23' });
  });

  it('works in a Field', () => {
    ({ unmount } = render(
      <Field fldLabel="Due" fldError="Too late" fldIsRequired>
        <DatePicker dtpLocale="de" />
      </Field>,
    ));

    expect(input().id).toBe(document.querySelector('label')?.htmlFor);
    expect(input().required).toBe(true);
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(
      document.getElementById(input().getAttribute('aria-describedby')!)
        ?.textContent,
    ).toBe('Too late');
  });

  it('reads what was typed when the field is left, or on Enter', () => {
    const onValueChange = vi.fn();
    show({ dtpOnValueChange: onValueChange });

    type('5.1.27');
    expect(onValueChange).not.toHaveBeenCalled();
    leave();
    expect(input().value).toBe('05.01.2027');

    type('2026-12-23');
    const enter = press(input(), 'Enter');
    expect(enter.defaultPrevented).toBe(false);
    expect(submitted()).toEqual({ due: '2026-12-23' });

    type('');
    leave();
    expect(onValueChange.mock.calls).toEqual([
      ['2027-01-05'],
      ['2026-12-23'],
      [null],
    ]);
  });

  it('keeps a text that is no date, invalid, until it is corrected', () => {
    const onValueChange = vi.fn();
    show({ dtpDefaultValue: '2026-12-23', dtpOnValueChange: onValueChange });

    type('31.02.2026');
    leave();
    expect(input().value).toBe('31.02.2026');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(input().validationMessage).toBe('Enter a valid date');
    expect(submitted()).toEqual({ due: '' });
    expect(onValueChange.mock.calls).toEqual([[null]]);

    type('28.02.2026');
    leave();
    expect(input().hasAttribute('aria-invalid')).toBe(false);
    expect(input().validationMessage).toBe('');
    expect(submitted()).toEqual({ due: '2026-02-28' });
  });

  it('refuses a typed day that can not be chosen', () => {
    show({
      dtpMin: '2026-12-01',
      dtpIsDateDisabled: (date) => date === '2026-12-24',
      dtpLabels: { unavailable: 'Nicht verfügbar' },
    });

    ['30.11.2026', '24.12.2026'].forEach((text) => {
      type(text);
      leave();
      expect(input().validationMessage).toBe('Nicht verfügbar');
      expect(submitted()).toEqual({ due: '' });
    });
  });

  it('opens the calendar on its day, and gives the focus back', async () => {
    const onValueChange = vi.fn();
    show({ dtpDefaultValue: '2026-12-23', dtpOnValueChange: onValueChange });
    const trigger = button('Choose a date');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    click(trigger);
    await nextFrame();
    expect(byRole('dialog')?.getAttribute('aria-label')).toBe('Choose a date');
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Mittwoch, 23. Dezember 2026',
    );

    press(document.activeElement!, 'Escape');
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    click(trigger);
    await nextFrame();
    press(document.activeElement!, 'ArrowRight');
    click(document.activeElement!);
    expect(byRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(input().value).toBe('24.12.2026');
    expect(onValueChange.mock.calls).toEqual([['2026-12-24']]);
  });

  it('clears a wrong text with a day of the calendar', () => {
    show();
    type('soon');
    leave();

    click(button('Choose a date'));
    click(document.querySelector('td button[tabindex="0"]')!);
    expect(input().getAttribute('aria-invalid')).toBeNull();
    expect(input().validationMessage).toBe('');
    expect(submitted().due).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('leaves the value to the caller when controlled', () => {
    const onValueChange = vi.fn();
    show({ dtpValue: '2026-12-23', dtpOnValueChange: onValueChange });

    type('24.12.2026');
    leave();
    expect(onValueChange.mock.calls).toEqual([['2026-12-24']]);
    expect(input().value).toBe('23.12.2026');
  });

  it('goes back to its first value with the form', () => {
    show({ dtpDefaultValue: '2026-12-23' });
    type('never');
    leave();

    click(byText('Reset'));
    expect(input().value).toBe('23.12.2026');
    expect(input().validationMessage).toBe('');
    expect(submitted()).toEqual({ due: '2026-12-23' });
  });

  it('has no calendar button when read-only, a disabled one when disabled', () => {
    show({ readOnly: true, dtpDefaultValue: '2026-12-23' });
    expect(button('Choose a date')).toBeNull();
    expect(submitted()).toEqual({ due: '2026-12-23' });
    unmount();

    show({ disabled: true, dtpDefaultValue: '2026-12-23' });
    expect(button('Choose a date').disabled).toBe(true);
    expect(submitted()).toEqual({});
  });
});

describe('DatePicker of a range', () => {
  const showRange = (props: Partial<DatePickerProps> = {}) =>
    show({
      dtpMode: 'range',
      name: 'from',
      dtpEndName: 'to',
      dtpDefaultValue: { start: '2026-12-01', end: '2026-12-23' },
      ...props,
    } as DatePickerProps);

  it('submits both days', () => {
    showRange();

    expect(input().value).toBe('01.12.2026 – 23.12.2026');
    expect(submitted()).toEqual({ from: '2026-12-01', to: '2026-12-23' });
  });

  it('reads two typed days, in any order', () => {
    showRange();

    type('24.12.2026 - 20.12.2026');
    leave();
    expect(input().value).toBe('20.12.2026 – 24.12.2026');

    type('24.12.2026');
    leave();
    expect(input().validationMessage).toBe('Enter a valid date');
    expect(submitted()).toEqual({ from: '', to: '' });
  });

  it('closes once both days are chosen', async () => {
    showRange();
    click(button('Choose dates'));
    await nextFrame();

    click(button('Donnerstag, 10. Dezember 2026'));
    expect(byRole('dialog')).not.toBeNull();
    click(button('Samstag, 12. Dezember 2026'));
    expect(byRole('dialog')).toBeNull();
    expect(submitted()).toEqual({ from: '2026-12-10', to: '2026-12-12' });
  });

  it('chooses a preset in one press', () => {
    showRange({
      dtpPresets: [
        {
          label: 'This month',
          value: { start: '2026-12-01', end: '2026-12-31' },
        },
        {
          label: 'So far',
          value: { start: '2026-12-01', end: '2026-12-23' },
        },
      ],
    });
    click(button('Choose dates'));
    expect(byText('So far').getAttribute('aria-pressed')).toBe('true');
    expect(byText('This month').getAttribute('aria-pressed')).toBe('false');

    click(byText('This month'));
    expect(byRole('dialog')).toBeNull();
    expect(submitted()).toEqual({ from: '2026-12-01', to: '2026-12-31' });
  });
});
