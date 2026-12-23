import { describe, expect, it } from 'vitest';

import {
  countDecimals,
  createNumberFormat,
  roundTo,
} from '../number-format.mjs';

const NBSP = '\u00a0';

describe('createNumberFormat().parse', () => {
  it.each([
    // the locale's own notation
    ['en', '1,234.5', 1234.5],
    ['en', '1,234,567', 1234567],
    ['de', '1.234,5', 1234.5],
    ['de', '1.234', 1234],
    ['de', '1.234.567', 1234567],
    ['pl', `1234${NBSP}567,25`, 1234567.25],
    ['fr', '1 234,5', 1234.5],
    ['de-CH', "1'234.5", 1234.5],
    ['en-IN', '12,34,567.5', 1234567.5],
    ['ar-EG', '١٬٢٣٤٫٥', 1234.5],
    // the other notation, where it can only mean one thing
    ['de', '1.5', 1.5],
    ['en', '1,5', 1.5],
    ['de', '1,234.5', 1234.5],
    ['en', '1,234', 1234],
    // signs, unfinished numbers
    ['en', '-12', -12],
    ['sv', '\u221212', -12],
    ['en', '+7', 7],
    ['en', '.5', 0.5],
    ['en', '5.', 5],
    ['en', '  42 ', 42],
  ])('%s: "%s" is %d', (locale, text, expected) => {
    const { parse } = createNumberFormat(
      locale,
      { maximumFractionDigits: 2 },
      1,
    );
    expect(parse(text)).toBe(expected);
  });

  it.each(['abc', '12abc', '1e5', '1.2.3', '1,2,3', '1.234,567,890', '-', '.'])(
    '"%s" is not a number',
    (text) => {
      expect(
        createNumberFormat('en', { maximumFractionDigits: 2 }, 1).parse(text),
      ).toBeNaN();
    },
  );

  it('an empty text is no number at all', () => {
    expect(createNumberFormat('en', {}, 1).parse('  ')).toBeNull();
  });

  it.each([
    ['de', { style: 'currency', currency: 'EUR' }, 1234.5],
    ['en', { style: 'currency', currency: 'EUR' }, -1234.5],
    // a currency written with a dot of its own
    ['da', { style: 'currency', currency: 'DKK' }, 1234.5],
    ['en', { style: 'unit', unit: 'day', unitDisplay: 'long' }, 1],
    ['en', { style: 'unit', unit: 'day', unitDisplay: 'long' }, 14],
    ['de', { style: 'percent' }, 0.07],
  ] as const)('%s reads what it wrote: %o %d', (locale, options, value) => {
    const { format, parse } = createNumberFormat(locale, options, 1);
    expect(parse(format(value))).toBe(value);
  });

  it('takes a currency by its code, or without one', () => {
    const { parse } = createNumberFormat(
      'de',
      { style: 'currency', currency: 'EUR' },
      1,
    );
    expect(parse('12,5 eur')).toBe(12.5);
    expect(parse('12,5')).toBe(12.5);
  });

  it('keeps as many decimals as it shows: those of the step by default', () => {
    expect(createNumberFormat('en', {}, 1).parse('2.6')).toBe(3);
    expect(createNumberFormat('en', {}, 0.25).parse('2.255')).toBe(2.26);
    expect(createNumberFormat('en', {}, 0.25).format(2.5)).toBe('2.5');
    expect(
      createNumberFormat('en', { minimumFractionDigits: 2 }, 1).format(2),
    ).toBe('2.00');
  });
});

it('countDecimals', () => {
  expect([5, 0.25, 1e-7, 1.5e-7, 1e21, -0.1].map(countDecimals)).toEqual([
    0, 2, 7, 8, 0, 1,
  ]);
});

it('roundTo leaves no floating-point noise, and no negative zero', () => {
  expect(roundTo(0.1 + 0.2, 1)).toBe(0.3);
  expect(roundTo(1.005, 2)).toBe(1.01);
  expect(roundTo(-1.005, 2)).toBe(-1.01);
  expect(roundTo(-0.001, 2)).toBe(0);
  expect(roundTo(1e21, 2)).toBe(1e21);
});
