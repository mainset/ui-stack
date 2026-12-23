'use client';

import { CALENDAR__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { isRtl } from '../../../elements/utils/index.mjs';
import { useIsClient } from '../../../hooks/useIsClient.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import type { DateRange, Weekday } from '../utils/calendar-date.mjs';
import {
  FIRST_DATE,
  LAST_DATE,
  addDays,
  addMonths,
  clampDate,
  createDateFormat,
  endOfMonth,
  getDates,
  getFirstDayOfWeek,
  getMonthWeeks,
  getToday,
  startOfMonth,
  startOfWeek,
} from '../utils/calendar-date.mjs';
import { useControllableValue } from '../utils/use-controllable-value.mjs';

const { baseClass: CALENDAR } = CALENDAR__CLASS_NAME_CONFIG;

const YEAR__MONTHS = 12;

interface CalendarLabels {
  /** @default 'Previous month' */
  previousMonth: string;
  /** @default 'Next month' */
  nextMonth: string;
}

const CALENDAR__DEFAULT_LABELS: CalendarLabels = {
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

interface CalendarSingleProps {
  /** One day, or a `range` of them: two presses @default 'single' */
  calMode?: 'single' | undefined;
  /** Controlled: the chosen day, `YYYY-MM-DD`, or `null`; pair it with {calOnValueChange} */
  calValue?: string | null | undefined;
  /** @default null */
  calDefaultValue?: string | null | undefined;
  calOnValueChange?: ((value: string) => void) | undefined;
}

interface CalendarRangeProps {
  calMode: 'range';
  /** Controlled: the first and the last day, or `null`; pair it with {calOnValueChange} */
  calValue?: DateRange | null | undefined;
  /** @default null */
  calDefaultValue?: DateRange | null | undefined;
  /** Both days are chosen */
  calOnValueChange?: ((value: DateRange) => void) | undefined;
}

interface CalendarBaseProps extends Omit<
  React.ComponentPropsWithRef<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** The first day to choose, `YYYY-MM-DD` */
  calMin?: string | undefined;
  /** The last one */
  calMax?: string | undefined;
  /** Days that can't be chosen; a range may still go over them */
  calIsDateDisabled?: ((date: string) => boolean) | undefined;
  /** Monday is 1, Sunday is 7 @default the one of {calLocale}, Monday if the browser can't tell */
  calFirstDayOfWeek?: Weekday | undefined;
  /**
   * The language of the months, the weekdays and the numbers. Give the page's: the default is the
   * runtime's, which may differ between the server and the browser
   */
  calLocale?: string | undefined;
  calLabels?: Partial<CalendarLabels> | undefined;
  /** The chosen day gets the focus when the `Popover` or `Dialog` around opens */
  calHasAutoFocus?: boolean | undefined;
}

type CalendarProps = CalendarBaseProps &
  (CalendarSingleProps | CalendarRangeProps);

const toRange = (one: string, other: string): DateRange =>
  one < other ? { start: one, end: other } : { start: other, end: one };

/** The day an arrow or a paging key goes to from {date}, if it's one of them */
function getDateAtKey(
  date: string,
  { key, shiftKey }: React.KeyboardEvent,
  isGridRtl: boolean,
  firstDayOfWeek: Weekday,
) {
  const forward = isGridRtl ? -1 : 1;
  const months = shiftKey ? YEAR__MONTHS : 1;

  switch (key) {
    case 'ArrowRight':
      return addDays(date, forward);
    case 'ArrowLeft':
      return addDays(date, -forward);
    case 'ArrowDown':
      return addDays(date, 7);
    case 'ArrowUp':
      return addDays(date, -7);
    case 'PageDown':
      return addMonths(date, months);
    case 'PageUp':
      return addMonths(date, -months);
    case 'Home':
      return startOfWeek(date, firstDayOfWeek);
    case 'End':
      return addDays(startOfWeek(date, firstDayOfWeek), 6);
    default:
      return undefined;
  }
}

// Where {date} is in the band of a range; the band of one day is no band
function getRangePart(date: string, [start, end = start]: string[]) {
  if (!start || !end || start === end || date < start || date > end)
    return undefined;
  if (date === start) return 'start';
  return date === end ? 'end' : 'middle';
}

/**
 * A month to choose a day from, or a range of days with `calMode="range"` (WAI-ARIA date grid).
 * Days are text, `YYYY-MM-DD`, without a time zone. The arrow keys go by days and weeks, Page Up /
 * Page Down by months (with Shift by years), Home / End to the ends of the week; Escape gives up a
 * range begun. Name it with `aria-label`. In a form, use `DatePicker`.
 *
 * @example
 * <Calendar aria-label="Delivery" calMin="2026-12-23" calOnValueChange={setDate} />
 * <Calendar calMode="range" calValue={{ start: '2026-12-01', end: '2026-12-23' }} … />
 */
function Calendar({
  calMode = 'single',
  calValue,
  calDefaultValue = null,
  calOnValueChange,
  calMin = FIRST_DATE,
  calMax = LAST_DATE,
  calIsDateDisabled,
  calFirstDayOfWeek,
  calLocale,
  calLabels,
  calHasAutoFocus,

  className,
  style,
  ...props
}: CalendarProps) {
  const titleId = React.useId();
  const gridRef = React.useRef<HTMLTableElement | null>(null);
  const isClient = useIsClient();
  const labels = { ...CALENDAR__DEFAULT_LABELS, ...calLabels };

  const [value, setValue] = useControllableValue<string | DateRange | null>(
    calValue,
    calDefaultValue,
    // NOTE: {calMode} tells which of the two it is
    calOnValueChange as
      ((value: string | DateRange | null) => void) | undefined,
  );
  const [valueStart] = getDates(value);

  // The day the keys are at: it's in the Tab order, and its month is the one shown
  const [activeDate, setActiveDate] = React.useState<string | null>(null);
  // A range begun: its first press, and the day pointed at since
  const [begunRange, setBegunRange] = React.useState<
    [start: string, other: string] | null
  >(null);

  // A value set from outside shows its month
  const [shownStart, setShownStart] = React.useState(valueStart);
  if (valueStart !== shownStart) {
    setShownStart(valueStart);
    setActiveDate(null);
  }

  // NOTE: what only the browser knows; the server and the hydration do without
  const today = isClient ? getToday() : undefined;
  const firstDayOfWeek =
    calFirstDayOfWeek ?? (isClient ? getFirstDayOfWeek(calLocale) : 1);

  const knownDate = activeDate ?? valueStart ?? today;
  const currentDate = clampDate(knownDate ?? '2000-01-01', calMin, calMax);
  const weeks = getMonthWeeks(currentDate, firstDayOfWeek);
  const shownDates = getDates(begunRange ? toRange(...begunRange) : value);

  const formats = React.useMemo(
    () => ({
      month: createDateFormat(calLocale, { month: 'long', year: 'numeric' }),
      weekday: createDateFormat(calLocale, { weekday: 'long' }),
      weekdayLetter: createDateFormat(calLocale, { weekday: 'narrow' }),
      fullDate: createDateFormat(calLocale, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      dayNumber: new Intl.NumberFormat(calLocale),
    }),
    [calLocale],
  );

  // The focus goes along with the current day, while it's in the grid
  React.useLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid?.contains(document.activeElement))
      grid.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [currentDate]);

  const goTo = (date: string) => setActiveDate(clampDate(date, calMin, calMax));

  const pointAt = (date: string) => {
    if (begunRange) setBegunRange([begunRange[0], date]);
  };

  const pick = (date: string) => {
    setActiveDate(date);

    if (calMode === 'range' && !begunRange) {
      setBegunRange([date, date]);
      return;
    }

    const range = toRange(begunRange?.[0] ?? date, date);
    setBegunRange(null);
    // NOTE: the month stays where the last press was
    setShownStart(range.start);
    setValue(calMode === 'range' ? range : date);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (event.key === 'Escape' && begunRange) {
      // NOTE: handled, so a popover around it stays open
      event.preventDefault();
      setBegunRange(null);
      return;
    }

    const nextDate = getDateAtKey(
      currentDate,
      event,
      isRtl(event.currentTarget),
      firstDayOfWeek,
    );
    if (!nextDate) return;

    event.preventDefault();
    goTo(nextDate);
    pointAt(clampDate(nextDate, calMin, calMax));
  };

  const renderCell = (date: string, column: number) => {
    const rangePart = getRangePart(date, shownDates);
    const isCurrent = date === currentDate;
    const isDisabled =
      date < calMin || date > calMax || Boolean(calIsDateDisabled?.(date));

    return (
      <td
        key={column}
        role="gridcell"
        className={`${CALENDAR}__cell`}
        aria-selected={Boolean(rangePart) || shownDates.includes(date)}
        data-range={rangePart}
      >
        <button
          type="button"
          className={`${CALENDAR}__day`}
          tabIndex={isCurrent ? 0 : -1}
          aria-label={formats.fullDate(date)}
          aria-current={date === today ? 'date' : undefined}
          aria-disabled={isDisabled || undefined}
          data-outside={
            startOfMonth(date) === startOfMonth(currentDate) ? undefined : ''
          }
          data-autofocus={calHasAutoFocus && isCurrent ? '' : undefined}
          onClick={() => {
            if (!isDisabled) pick(date);
          }}
          onPointerEnter={() => pointAt(date)}
        >
          {formats.dayNumber.format(Number(date.slice(8)))}
        </button>
      </td>
    );
  };

  return (
    <div
      role="group"
      className={cnx(className, CALENDAR)}
      // NOTE: the server doesn't know today where the visitor is: the month only takes its room
      style={{ ...(!knownDate && { visibility: 'hidden' }), ...style }}
      {...props}
    >
      <div className={`${CALENDAR}__header`}>
        <span id={titleId} className={`${CALENDAR}__title`} aria-live="polite">
          {formats.month(currentDate)}
        </span>
        <Button
          btnIsIcon
          btnSize="sm"
          aria-label={labels.previousMonth}
          // NOTE: not `disabled`, which would drop the focus of the button at the last month
          aria-disabled={startOfMonth(currentDate) <= calMin || undefined}
          onClick={() => goTo(addMonths(currentDate, -1))}
        >
          <span
            className={`${CALENDAR}__arrow ${CALENDAR}__arrow--start`}
            aria-hidden="true"
          />
        </Button>
        <Button
          btnIsIcon
          btnSize="sm"
          aria-label={labels.nextMonth}
          aria-disabled={endOfMonth(currentDate) >= calMax || undefined}
          onClick={() => goTo(addMonths(currentDate, 1))}
        >
          <span
            className={`${CALENDAR}__arrow ${CALENDAR}__arrow--end`}
            aria-hidden="true"
          />
        </Button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        className={`${CALENDAR}__grid`}
        aria-labelledby={titleId}
        aria-multiselectable={calMode === 'range' || undefined}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => pointAt(currentDate)}
      >
        <thead>
          <tr>
            {weeks[0]?.map((date) => (
              <th
                key={formats.weekday(date)}
                scope="col"
                className={`${CALENDAR}__weekday`}
                aria-label={formats.weekday(date)}
              >
                {formats.weekdayLetter(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            // NOTE: by their place, so the focus and the pointer stay on a day while months change
            <tr key={row}>{week.map(renderCell)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { Calendar };
export type {
  CalendarLabels,
  CalendarProps,
  CalendarRangeProps,
  CalendarSingleProps,
};
