// Calendar days as ISO text ("2026-12-23"), with no time and no time zone: a day is the same day
// everywhere, and days compare as text. The maths runs in UTC, which has no daylight saving time.
import { toAsciiDigits } from './to-ascii-digits.mjs';

/** Two days, the first and the last one of the range, `YYYY-MM-DD` */
interface DateRange {
  start: string;
  end: string;
}

/** Monday is 1, Sunday is 7, as in `Intl` */
type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const DAY__MS = 24 * 60 * 60 * 1000;
const WEEK__DAYS = 7;
// As many as a month can touch, so every month is equally tall
const MONTH__WEEKS = 6;
// The days four digits of a year can tell
const FIRST_DATE = '0001-01-01';
const LAST_DATE = '9999-12-31';

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);

const toDate = (time: number) =>
  new Date(Math.min(Math.max(time, toTime(FIRST_DATE)), toTime(LAST_DATE)))
    .toISOString()
    .slice(0, 10);

/** Whether {text} is a day that exists: "2026-02-31" isn't */
const isCalendarDate = (text: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text) &&
  // NOTE: some engines read February 31 as March 3
  !Number.isNaN(toTime(text)) &&
  toDate(toTime(text)) === text;

/** The days of a value: none, one, or the two of a range */
const getDates = (value: string | DateRange | null) =>
  (value === null || typeof value === 'string'
    ? [value ?? '']
    : [value.start, value.end]
  ).filter(isCalendarDate);

/** Today where the visitor is */
function getToday() {
  const now = new Date();

  return toDate(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

const addDays = (date: string, count: number) =>
  toDate(toTime(date) + count * DAY__MS);

const startOfMonth = (date: string) => `${date.slice(0, 8)}01`;

function endOfMonth(date: string) {
  const end = new Date(toTime(startOfMonth(date)));
  end.setUTCMonth(end.getUTCMonth() + 1, 0);

  return toDate(end.getTime());
}

/** The same day {count} months away, or the last one of a shorter month */
function addMonths(date: string, count: number) {
  const month = new Date(toTime(startOfMonth(date)));
  month.setUTCMonth(month.getUTCMonth() + count);

  const sameDay = toDate(month.getTime()).slice(0, 8) + date.slice(8);
  const lastDay = endOfMonth(sameDay);
  return sameDay < lastDay ? sameDay : lastDay;
}

const clampDate = (date: string, min: string, max: string) => {
  if (date < min) return min;
  return date > max ? max : date;
};

function startOfWeek(date: string, firstDayOfWeek: Weekday) {
  const weekday = new Date(toTime(date)).getUTCDay();

  return addDays(date, -((weekday - firstDayOfWeek + WEEK__DAYS) % WEEK__DAYS));
}

/** The weeks around the month of {date}, with the days of the months next to it */
function getMonthWeeks(date: string, firstDayOfWeek: Weekday) {
  const start = startOfWeek(startOfMonth(date), firstDayOfWeek);

  return Array.from({ length: MONTH__WEEKS }, (_week, week) =>
    Array.from({ length: WEEK__DAYS }, (_day, day) =>
      addDays(start, week * WEEK__DAYS + day),
    ),
  );
}

/** The day a week starts with in {locale}; Monday where the browser can't tell (Firefox) */
function getFirstDayOfWeek(locale: string | undefined): Weekday {
  const { locale: usedLocale } = new Intl.DateTimeFormat(
    locale,
  ).resolvedOptions();
  const intlLocale = new Intl.Locale(usedLocale) as {
    getWeekInfo?: () => { firstDay: Weekday };
    // NOTE: the same as a property, in browsers of 2021 to 2023
    weekInfo?: { firstDay: Weekday };
  };

  return (intlLocale.getWeekInfo?.() ?? intlLocale.weekInfo)?.firstDay ?? 1;
}

// NOTE: ISO days are Gregorian, whatever the calendar of the locale is
const CALENDAR__FORMAT_OPTIONS = { timeZone: 'UTC', calendar: 'gregory' };

/** A formatter of days: `Intl.DateTimeFormat` without its time zone */
function createDateFormat(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
) {
  const dateFormat = new Intl.DateTimeFormat(locale, {
    ...options,
    ...CALENDAR__FORMAT_OPTIONS,
  });

  return (date: string) => dateFormat.format(toTime(date));
}

const FIELD__FORMAT_OPTIONS = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
} as const;

type DateFieldPart = keyof typeof FIELD__FORMAT_OPTIONS;

// The numbers of a day and what's between them, in the order of {locale}
const getDateFieldParts = (locale: string | undefined) =>
  new Intl.DateTimeFormat(locale, {
    ...FIELD__FORMAT_OPTIONS,
    ...CALENDAR__FORMAT_OPTIONS,
  }).formatToParts(0);

const isDateFieldPart = (part: string): part is DateFieldPart =>
  part in FIELD__FORMAT_OPTIONS;

/** A day in numbers, the way {locale} writes them: "12/23/2026", "23.12.2026" */
const formatDateField = (date: string, locale: string | undefined) =>
  createDateFormat(locale, FIELD__FORMAT_OPTIONS)(date);

/** The same with {letters} for the numbers: "DD.MM.YYYY" */
const formatDatePattern = (
  letters: Record<DateFieldPart, string>,
  locale: string | undefined,
) =>
  getDateFieldParts(locale)
    .map(({ type, value }) => (isDateFieldPart(type) ? letters[type] : value))
    .join('');

// A year in two digits: 1969 to 2068, as most systems read it
const toFullYear = (year: string) =>
  year.length === 2 ? `${Number(year) < 69 ? '20' : '19'}${year}` : year;

/**
 * The days typed in {text}, as numbers in the order of {locale} ("23.12.26", "23122026") or with
 * the year first ("2026-12-23"). None at all when a part of it can't be read.
 */
function parseDateField(text: string, locale: string | undefined) {
  const parts = getDateFieldParts(locale);
  // The letters some locales write around the numbers ("23.12.2026 г.")
  const letters = parts
    .filter(({ type }) => type === 'literal')
    .flatMap(({ value }) => value.match(/\p{L}+/gu) ?? []);
  const digits = letters.reduce(
    (rest, letter) => rest.split(letter).join(' '),
    toAsciiDigits(text, locale),
  );
  if (/\p{L}/u.test(digits)) return [];

  const localeOrder = parts.map(({ type }) => type).filter(isDateFieldPart);
  const numbers = digits.match(/\d+/g) ?? [];
  const dates: string[] = [];

  while (numbers.length) {
    const [first = ''] = numbers;
    // NOTE: the numeric keyboard of a phone may have no separators: "23122026", "231226"
    const isUnseparated = first.length === 8 || first.length === 6;
    const order: DateFieldPart[] =
      first.length === 4 ? ['year', 'month', 'day'] : localeOrder;
    const date = { year: '', month: '', day: '' };
    let rest = first;

    order.forEach((part) => {
      const length = part === 'year' ? first.length - 4 : 2;
      date[part] = isUnseparated
        ? rest.slice(0, length)
        : (numbers.shift() ?? '');
      rest = rest.slice(length);
    });
    if (isUnseparated) numbers.shift();

    dates.push(
      [
        toFullYear(date.year),
        date.month.padStart(2, '0'),
        date.day.padStart(2, '0'),
      ].join('-'),
    );
  }

  return dates.every(isCalendarDate) ? dates : [];
}

export {
  FIRST_DATE,
  LAST_DATE,
  addDays,
  addMonths,
  clampDate,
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
  startOfMonth,
  startOfWeek,
};
export type { DateFieldPart, DateRange, Weekday };
