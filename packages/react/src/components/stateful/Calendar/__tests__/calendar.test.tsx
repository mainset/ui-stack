// @vitest-environment jsdom
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  allByRole,
  at,
  byRole,
  click,
  press,
  render,
} from '../../../../../test/dom.js';
import type { CalendarProps } from '../Calendar.js';
import { Calendar } from '../Calendar.js';

let unmount: () => void = () => undefined;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 23, 12), toFake: ['Date'] });
});

afterEach(() => {
  unmount();
  vi.useRealTimers();
});

const show = (props: CalendarProps = {}) => {
  ({ unmount } = render(<Calendar calLocale="en-GB" {...props} />));
};

// NOTE: without the comma some versions of ICU put after the weekday
const labelOf = (node: Element | null) =>
  node?.getAttribute('aria-label')?.replace(',', '');
const button = (label: string) =>
  [...document.querySelectorAll('button')].find(
    (node) => labelOf(node) === label,
  )!;
const day = button;
const title = () => document.querySelector('[aria-live]')?.textContent;
const activeLabel = () => labelOf(document.activeElement);
const pressActive = (key: string, init?: { shiftKey?: boolean }) =>
  press(document.activeElement!, key, init);
const focusDay = () =>
  React.act(() =>
    document.querySelector<HTMLElement>('td [tabindex="0"]')?.focus(),
  );
const selected = () =>
  allByRole('gridcell')
    .filter((cell) => cell.getAttribute('aria-selected') === 'true')
    .map((cell) => [cell.textContent, cell.dataset.range]);

function pointAt(target: Element) {
  React.act(() => {
    // NOTE: React makes `pointerenter` out of it
    target.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
  });
}

describe('Calendar', () => {
  it('is a grid of the month with today marked and in the Tab order', () => {
    show();

    const grid = byRole('grid')!;
    expect(
      document.getElementById(grid.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toBe('December 2026');
    expect(grid.querySelectorAll('tbody tr')).toHaveLength(6);
    expect([...grid.querySelectorAll('th')].map(labelOf)).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ]);
    expect([...grid.querySelectorAll('[tabindex="0"]')].map(labelOf)).toEqual([
      'Wednesday 23 December 2026',
    ]);
    expect(day('Wednesday 23 December 2026').getAttribute('aria-current')).toBe(
      'date',
    );
    expect(selected()).toEqual([]);
  });

  it('starts the week where the locale or the prop says', () => {
    show({ calLocale: 'en-US' });
    expect(at(allByRole('gridcell'), 0).textContent).toBe('29');
    unmount();

    show({ calLocale: 'en-US', calFirstDayOfWeek: 1 });
    expect(at(allByRole('gridcell'), 0).textContent).toBe('30');
  });

  it('chooses a day, uncontrolled', () => {
    const onValueChange = vi.fn();
    show({
      calDefaultValue: '2026-12-10',
      calOnValueChange: onValueChange,
    });

    click(day('Friday 18 December 2026'));
    expect(onValueChange.mock.calls).toEqual([['2026-12-18']]);
    expect(selected()).toEqual([['18', undefined]]);
  });

  it('leaves the value to the caller when controlled, and follows it', () => {
    const {
      container,
      rerender,
      unmount: unmountRoot,
    } = render(<Calendar calLocale="en-GB" calValue="2026-12-10" />);
    unmount = unmountRoot;

    click(day('Friday 18 December 2026'));
    expect(selected()).toEqual([['10', undefined]]);

    rerender(<Calendar calLocale="en-GB" calValue="2027-03-01" />);
    expect(container.querySelector('[aria-live]')?.textContent).toBe(
      'March 2027',
    );
    expect(selected()).toEqual([['1', undefined]]);
  });

  it('goes by days, weeks, months and years with the keys', () => {
    show({ calDefaultValue: '2026-12-23' });
    focusDay();

    pressActive('ArrowRight');
    expect(activeLabel()).toBe('Thursday 24 December 2026');
    pressActive('ArrowDown');
    expect(activeLabel()).toBe('Thursday 31 December 2026');
    pressActive('ArrowRight');
    expect(activeLabel()).toBe('Friday 1 January 2027');
    expect(title()).toBe('January 2027');
    pressActive('Home');
    expect(activeLabel()).toBe('Monday 28 December 2026');
    pressActive('End');
    expect(activeLabel()).toBe('Sunday 3 January 2027');
    pressActive('PageUp');
    expect(activeLabel()).toBe('Thursday 3 December 2026');
    pressActive('PageDown', { shiftKey: true });
    expect(activeLabel()).toBe('Friday 3 December 2027');
    pressActive('ArrowUp');
    pressActive('ArrowLeft');
    expect(activeLabel()).toBe('Thursday 25 November 2027');
    expect(document.querySelectorAll('td [tabindex="0"]')).toHaveLength(1);
  });

  it('mirrors the arrow keys in an RTL section', () => {
    ({ unmount } = render(
      <div dir="rtl">
        <Calendar calLocale="en-GB" calDefaultValue="2026-12-23" />
      </div>,
    ));
    focusDay();

    pressActive('ArrowLeft');
    expect(activeLabel()).toBe('Thursday 24 December 2026');
    pressActive('ArrowRight');
    expect(activeLabel()).toBe('Wednesday 23 December 2026');
  });

  it('changes the month with its buttons, which keep the focus', () => {
    show({ calDefaultValue: '2026-12-31', calMax: '2027-02-10' });

    React.act(() => button('Next month').focus());
    click(button('Next month'));
    click(button('Next month'));
    expect(title()).toBe('February 2027');
    expect(activeLabel()).toBe('Next month');
    // January 31 has no such day in February, and the 28th is after the last one
    focusDay();
    expect(activeLabel()).toBe('Wednesday 10 February 2027');
    expect(button('Next month').getAttribute('aria-disabled')).toBe('true');
    expect(button('Previous month').hasAttribute('aria-disabled')).toBe(false);
  });

  it('refuses the days that are out of reach', () => {
    const onValueChange = vi.fn();
    show({
      calDefaultValue: '2026-12-23',
      calMin: '2026-12-21',
      calMax: '2026-12-25',
      calIsDateDisabled: (date) => date === '2026-12-24',
      calOnValueChange: onValueChange,
    });

    click(day('Sunday 20 December 2026'));
    click(day('Thursday 24 December 2026'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(day('Thursday 24 December 2026').getAttribute('aria-disabled')).toBe(
      'true',
    );

    focusDay();
    pressActive('ArrowRight');
    // the keys go over a disabled day, so a screen reader finds it
    expect(activeLabel()).toBe('Thursday 24 December 2026');
    pressActive('PageDown');
    expect(activeLabel()).toBe('Friday 25 December 2026');
  });

  it('chooses a range in two presses, in any order', () => {
    const onValueChange = vi.fn();
    show({
      calMode: 'range',
      calDefaultValue: { start: '2026-12-01', end: '2026-12-03' },
      calOnValueChange: onValueChange,
    });
    expect(selected()).toEqual([
      ['1', 'start'],
      ['2', 'middle'],
      ['3', 'end'],
    ]);
    expect(byRole('grid')?.getAttribute('aria-multiselectable')).toBe('true');

    click(day('Friday 18 December 2026'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(selected()).toEqual([['18', undefined]]);

    pointAt(day('Wednesday 16 December 2026'));
    expect(selected()).toEqual([
      ['16', 'start'],
      ['17', 'middle'],
      ['18', 'end'],
    ]);

    click(day('Wednesday 16 December 2026'));
    expect(onValueChange.mock.calls).toEqual([
      [{ start: '2026-12-16', end: '2026-12-18' }],
    ]);
  });

  it('keeps showing the month of the last press of a range', () => {
    show({ calMode: 'range' });

    click(day('Wednesday 30 December 2026'));
    click(button('Next month'));
    click(day('Tuesday 5 January 2027'));

    expect(title()).toBe('January 2027');
    expect(selected()).toHaveLength(7);
  });

  it('shows the range with the keys, and gives it up with Escape', () => {
    const onKeyDown = vi.fn();
    const value = { start: '2026-12-01', end: '2026-12-01' };
    ({ unmount } = render(
      <div onKeyDown={(event) => onKeyDown(event.key, event.defaultPrevented)}>
        <Calendar calLocale="en-GB" calMode="range" calDefaultValue={value} />
      </div>,
    ));
    focusDay();
    click(document.activeElement!);
    pressActive('ArrowRight');
    expect(selected()).toEqual([
      ['1', 'start'],
      ['2', 'end'],
    ]);

    pressActive('Escape');
    expect(selected()).toEqual([['1', undefined]]);
    // a popover around it closes with the next one only
    expect(onKeyDown).toHaveBeenLastCalledWith('Escape', true);
    pressActive('Escape');
    expect(onKeyDown).toHaveBeenLastCalledWith('Escape', false);
  });

  it('leaves today to the browser', () => {
    const unknown = renderToString(<Calendar calLocale="en-US" />);
    expect(unknown).toContain('visibility:hidden');
    expect(unknown).not.toContain('aria-current');

    const known = renderToString(
      <Calendar calLocale="en-US" calDefaultValue="2026-12-23" />,
    );
    expect(known).not.toContain('visibility:hidden');
    expect(known).toContain('December 2026');
  });

  it('hydrates without a mismatch', async () => {
    const { hydrateRoot } = await import('react-dom/client');
    const onRecoverableError = vi.fn();
    const container = document.createElement('div');
    container.innerHTML = renderToString(<Calendar calLocale="en-US" />);
    document.body.append(container);

    const root = await React.act(async () =>
      hydrateRoot(container, <Calendar calLocale="en-US" />, {
        onRecoverableError,
      }),
    );
    unmount = () => {
      React.act(() => root.unmount());
      container.remove();
    };

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(title()).toBe('December 2026');
    expect(at(allByRole('gridcell'), 0).textContent).toBe('29');
  });
});
