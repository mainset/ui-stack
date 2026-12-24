import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  addDays,
  addMonths,
  createDateFormat,
  endOfMonth,
  formatDateField,
  formatDatePattern,
  getDates,
  getFirstDayOfWeek,
  getMonthWeeks,
  getToday,
  isCalendarDate,
  parseDateField,
  startOfWeek,
} from '../calendar-date.mjs';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('calendar days', () => {
  it('knows the days that exist', () => {
    expect(isCalendarDate('2028-02-29')).toBe(true);
    expect(isCalendarDate('2026-02-29')).toBe(false);
    expect(isCalendarDate('2026-02-31')).toBe(false);
    expect(isCalendarDate('2026-13-01')).toBe(false);
    expect(isCalendarDate('0000-01-01')).toBe(false);
    expect(isCalendarDate('2026-1-1')).toBe(false);
    expect(isCalendarDate('2026-12-23T10:00:00Z')).toBe(false);
  });

  it('reads the days of a value', () => {
    expect(getDates(null)).toEqual([]);
    expect(getDates('')).toEqual([]);
    expect(getDates('2026-12-23')).toEqual(['2026-12-23']);
    expect(getDates({ start: '2026-12-01', end: '2026-12-23' })).toEqual([
      '2026-12-01',
      '2026-12-23',
    ]);
  });

  it('adds days over months, years and the change of the clocks', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    // the clocks change on these nights in Europe and in the US
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-11-01', 1)).toBe('2026-11-02');
    expect(addDays('9999-12-31', 1)).toBe('9999-12-31');
  });

  it('adds months, keeping to the end of a shorter one', () => {
    expect(addMonths('2026-12-23', 1)).toBe('2027-01-23');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-02-29', -12)).toBe('2027-02-28');
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
    expect(endOfMonth('2028-02-10')).toBe('2028-02-29');
  });

  it('starts the week where the locale does', () => {
    // a Wednesday
    expect(startOfWeek('2026-12-23', 1)).toBe('2026-12-21');
    expect(startOfWeek('2026-12-23', 7)).toBe('2026-12-20');
    expect(startOfWeek('2026-12-23', 3)).toBe('2026-12-23');
    expect(getFirstDayOfWeek('en-US')).toBe(7);
    expect(getFirstDayOfWeek('de')).toBe(1);
  });

  it('starts the week on Monday where the browser knows no week', () => {
    const { prototype } = Intl.Locale as unknown as {
      prototype: { getWeekInfo?: () => unknown };
    };
    const { getWeekInfo } = prototype;
    delete prototype.getWeekInfo;

    try {
      expect(getFirstDayOfWeek('en-US')).toBe(1);
    } finally {
      if (getWeekInfo) prototype.getWeekInfo = getWeekInfo;
    }
  });

  it('lays a month out in six weeks', () => {
    const weeks = getMonthWeeks('2026-12-23', 1);

    expect(weeks).toHaveLength(6);
    expect(weeks[0]?.[0]).toBe('2026-11-30');
    expect(weeks[5]?.[6]).toBe('2027-01-10');
    // a February that is exactly four weeks long
    expect(getMonthWeeks('2027-02-01', 1)[0]?.[0]).toBe('2027-02-01');
  });

  it('takes today from the clock of the visitor, not from UTC', () => {
    vi.stubEnv('TZ', 'Pacific/Auckland');
    vi.useFakeTimers({ now: new Date('2026-12-22T20:00:00Z') });
    expect(getToday()).toBe('2026-12-23');

    vi.stubEnv('TZ', 'America/Los_Angeles');
    vi.setSystemTime(new Date('2026-12-23T03:00:00Z'));
    expect(getToday()).toBe('2026-12-22');
  });
});

describe('days as text', () => {
  it('writes the same day in every time zone', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');

    expect(formatDateField('2026-12-23', 'en-US')).toBe('12/23/2026');
    expect(formatDateField('2026-12-23', 'de')).toBe('23.12.2026');
    expect(
      createDateFormat('en', { month: 'long', year: 'numeric' })('2026-12-01'),
    ).toBe('December 2026');
  });

  it('keeps to the Gregorian calendar', () => {
    expect(formatDateField('2026-12-23', 'th')).toBe('23/12/2026');
    expect(formatDateField('2026-12-23', 'fa')).toBe('۲۰۲۶/۱۲/۲۳');
  });

  it('writes the pattern of a locale', () => {
    const letters = { day: 'DD', month: 'MM', year: 'YYYY' };

    expect(formatDatePattern(letters, 'en-US')).toBe('MM/DD/YYYY');
    expect(formatDatePattern(letters, 'hu')).toBe('YYYY. MM. DD.');
  });

  it.each([
    ['en-US', '12/23/2026'],
    ['en-US', '12-23-26'],
    ['en-US', '12 23 2026'],
    ['en-GB', '23/12/2026'],
    ['de', '23.12.2026'],
    ['de', '23122026'],
    ['de', '231226'],
    ['de', ' 2026-12-23 '],
    ['en-US', '2026/12/23'],
    ['ja', '26/12/23'],
    ['ja', '20261223'],
    ['bg', '23.12.2026 г.'],
    ['ko', '2026. 12. 23.'],
    ['ar-EG', '٢٣‏/١٢‏/٢٠٢٦'],
    ['ar-EG', '23/12/2026'],
  ])('reads %s %s', (locale, text) => {
    expect(parseDateField(text, locale)).toEqual(['2026-12-23']);
  });

  it('reads what it writes', () => {
    ['en-US', 'en-GB', 'pl', 'uk', 'bg', 'hu', 'cs', 'fa', 'he', 'th'].forEach(
      (locale) => {
        const text = ['2026-01-02', '2026-12-23']
          .map((date) => formatDateField(date, locale))
          .join(' – ');

        expect(parseDateField(text, locale)).toEqual([
          '2026-01-02',
          '2026-12-23',
        ]);
      },
    );
  });

  it.each(['12/23', '31.02.2026', '12/23/202', 'tomorrow', '23 Dec 2026', '5'])(
    'reads no day in %s',
    (text) => {
      expect(parseDateField(text, 'de')).toEqual([]);
    },
  );

  it('reads a year in two digits', () => {
    expect(parseDateField('1.2.68', 'de')).toEqual(['2068-02-01']);
    expect(parseDateField('1.2.69', 'de')).toEqual(['1969-02-01']);
  });
});
