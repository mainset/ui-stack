'use client';

import { DATE_PICKER__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import type { InputProps } from '../../../elements/Input/index.mjs';
import { Input } from '../../../elements/Input/index.mjs';
import { mergeRefs } from '../../../elements/utils/index.mjs';
import { Button } from '../../stateless/Button/index.mjs';
import { InputGroup } from '../../stateless/InputGroup/index.mjs';
import type { CalendarLabels, CalendarProps } from '../Calendar/index.mjs';
import { Calendar } from '../Calendar/index.mjs';
import { Popover } from '../Popover/index.mjs';
import type { DateRange } from '../utils/calendar-date.mjs';
import {
  FIRST_DATE,
  LAST_DATE,
  formatDateField,
  formatDatePattern,
  getDates,
  parseDateField,
} from '../utils/calendar-date.mjs';
import { useControllableValue } from '../utils/use-controllable-value.mjs';
import { useFormReset } from '../utils/use-form-reset.mjs';

const { baseClass: DATE_PICKER } = DATE_PICKER__CLASS_NAME_CONFIG;

// Between the two days of a range in the field
const RANGE__SEPARATOR = ' – ';

interface DatePickerLabels extends CalendarLabels {
  /** The calendar button and what it opens @default 'Choose a date', of a range 'Choose dates' */
  choose: string;
  /** The group of {dtpPresets} @default 'Presets' */
  presets: string;
  /** What the browser says about a text that isn't a date @default 'Enter a valid date' */
  invalid: string;
  /** … and about a day that can't be chosen @default 'This date is not available' */
  unavailable: string;
  /** The placeholder's letters @default 'DD' */
  day: string;
  /** @default 'MM' */
  month: string;
  /** @default 'YYYY' */
  year: string;
}

interface DateRangePreset {
  label: string;
  value: DateRange;
}

interface DatePickerSingleProps {
  /** One day, or a `range` of them @default 'single' */
  dtpMode?: 'single' | undefined;
  /** Controlled: the day, `YYYY-MM-DD`, or `null` for an empty field */
  dtpValue?: string | null | undefined;
  /** @default null */
  dtpDefaultValue?: string | null | undefined;
  /** A day was chosen, or typed and the field left; `null` when it's emptied or not a date */
  dtpOnValueChange?: ((value: string | null) => void) | undefined;
  dtpEndName?: undefined;
  dtpPresets?: undefined;
}

interface DatePickerRangeProps {
  dtpMode: 'range';
  /** Controlled: the first and the last day, or `null` for an empty field */
  dtpValue?: DateRange | null | undefined;
  /** @default null */
  dtpDefaultValue?: DateRange | null | undefined;
  /** Both days were chosen, or typed and the field left; `null` when it's emptied or not dates */
  dtpOnValueChange?: ((value: DateRange | null) => void) | undefined;
  /** Submits the last day, as `name` does the first */
  dtpEndName?: string | undefined;
  /** Ranges to choose in one press: "Last 30 days" */
  dtpPresets?: DateRangePreset[] | undefined;
}

type DatePickerBaseProps = Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'children'
> & {
  /** The first day to choose, `YYYY-MM-DD` */
  dtpMin?: string | undefined;
  /** The last one */
  dtpMax?: string | undefined;
  /** Days that can't be chosen; a range may still go over them */
  dtpIsDateDisabled?: ((date: string) => boolean) | undefined;
  /** Monday is 1, Sunday is 7 @default the one of {dtpLocale}, Monday if the browser can't tell */
  dtpFirstDayOfWeek?: CalendarProps['calFirstDayOfWeek'];
  /**
   * The language dates are written and read in. Give the page's: the default is the runtime's,
   * which may differ between the server and the browser
   */
  dtpLocale?: string | undefined;
  dtpLabels?: Partial<DatePickerLabels> | undefined;
};

type DatePickerProps = DatePickerBaseProps &
  (DatePickerSingleProps | DatePickerRangeProps);

const CalendarIcon = () => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 3h8a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 4 3ZM2.5 6.5h11M5.5 1.75V4M10.5 1.75V4" />
  </svg>
);

/**
 * A date field: type the day in numbers, the way {dtpLocale} writes them ("23.12.2026",
 * "23122026") or as `2026-12-23`, or choose it from a calendar. With `dtpMode="range"` it's two
 * days, with {dtpPresets} beside the calendar. Values are text, `YYYY-MM-DD`, without a time zone;
 * that's what `name` (and `dtpEndName`) submit. A text that isn't a date stays in the field, marked
 * invalid, and keeps its form from being sent.
 *
 * @example
 * <Field fldLabel="Due date">
 *   <DatePicker name="due" dtpLocale="de" dtpMin="2026-12-23" />
 * </Field>
 * <Field fldLabel="Period">
 *   <DatePicker dtpMode="range" name="from" dtpEndName="to" dtpPresets={presets} />
 * </Field>
 */
function DatePicker({
  dtpMode = 'single',
  dtpValue,
  dtpDefaultValue = null,
  dtpOnValueChange,
  dtpEndName,
  dtpPresets,
  dtpMin = FIRST_DATE,
  dtpMax = LAST_DATE,
  dtpIsDateDisabled,
  dtpFirstDayOfWeek,
  dtpLocale,
  dtpLabels,

  ctlSize,
  name,
  form,
  disabled,
  readOnly,
  className,
  style,
  'aria-invalid': invalid,
  onBlur,
  onKeyDown,
  ref,
  ...props
}: DatePickerProps) {
  const isRange = dtpMode === 'range';
  const labels: DatePickerLabels = {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    choose: isRange ? 'Choose dates' : 'Choose a date',
    presets: 'Presets',
    invalid: 'Enter a valid date',
    unavailable: 'This date is not available',
    day: 'DD',
    month: 'MM',
    year: 'YYYY',
    ...dtpLabels,
  };

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const setInputRef = React.useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);

  const [value, setValue] = useControllableValue<string | DateRange | null>(
    dtpValue,
    dtpDefaultValue,
    // NOTE: {dtpMode} tells which of the two it is
    dtpOnValueChange as
      ((value: string | DateRange | null) => void) | undefined,
  );
  const [initialValue] = React.useState(value);
  // What is being typed, or couldn't be read; `null` while the field shows its value
  const [draft, setDraft] = React.useState<string | null>(null);
  const [problem, setProblem] = React.useState<
    'invalid' | 'unavailable' | null
  >(null);

  const dates = getDates(value);
  const text = dates
    .map((date) => formatDateField(date, dtpLocale))
    .join(RANGE__SEPARATOR);
  const pattern = formatDatePattern(labels, dtpLocale);

  const show = (nextValue: string | DateRange | null) => {
    setDraft(null);
    setProblem(null);
    setValue(nextValue);
  };

  const readDraft = () => {
    if (draft === null) return;
    if (!draft.trim()) {
      show(null);
      return;
    }

    const [start, end, ...rest] = parseDateField(draft, dtpLocale).sort();
    const isComplete = start && Boolean(end) === isRange && !rest.length;
    const isAvailable = [start, end].every(
      (date) =>
        !date ||
        (date >= dtpMin && date <= dtpMax && !dtpIsDateDisabled?.(date)),
    );

    if (isComplete && isAvailable) {
      show(end ? { start, end } : start);
      return;
    }

    // NOTE: the text stays, to be corrected
    setProblem(isComplete ? 'unavailable' : 'invalid');
    setValue(null);
  };

  const choose = (nextValue: string | DateRange) => {
    show(nextValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  useFormReset(inputRef, () => show(initialValue));

  const problemText = problem ? labels[problem] : '';
  React.useLayoutEffect(() => {
    inputRef.current?.setCustomValidity(problemText);
  }, [problemText]);

  const calendarModeProps = isRange
    ? { calMode: 'range' as const, calValue: value as DateRange | null }
    : { calValue: value as string | null };

  return (
    <Popover popIsOpen={isOpen} popOnOpenChange={setIsOpen} popAlign="end">
      <InputGroup
        ctlSize={ctlSize}
        className={className}
        style={style}
        ingEnd={
          !readOnly && (
            <Popover.Trigger>
              <Button
                ref={triggerRef}
                btnIsIcon
                btnSize="xs"
                aria-label={labels.choose}
                disabled={disabled}
              >
                <CalendarIcon />
              </Button>
            </Popover.Trigger>
          )
        }
      >
        <Input
          autoComplete="off"
          // NOTE: a range takes a separator, which the numeric keyboard of a phone may not have
          inputMode={isRange ? undefined : 'numeric'}
          placeholder={
            isRange ? [pattern, pattern].join(RANGE__SEPARATOR) : pattern
          }
          {...props}
          ref={setInputRef}
          form={form}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={problem ? true : invalid}
          value={draft ?? text}
          onChange={(event) => {
            setDraft(event.target.value);
            setProblem(null);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            // NOTE: not prevented: Enter still submits the form, with this date
            if (event.key === 'Enter' && !event.defaultPrevented) readDraft();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            readDraft();
          }}
        />
      </InputGroup>
      {name && (
        <input
          type="hidden"
          name={name}
          form={form}
          disabled={disabled}
          value={dates[0] ?? ''}
        />
      )}
      {dtpEndName && (
        <input
          type="hidden"
          name={dtpEndName}
          form={form}
          disabled={disabled}
          value={dates[1] ?? ''}
        />
      )}
      <Popover.Content className={DATE_PICKER} aria-label={labels.choose}>
        {dtpPresets && (
          <div
            role="group"
            aria-label={labels.presets}
            className={`${DATE_PICKER}__presets`}
          >
            {dtpPresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`${DATE_PICKER}__preset`}
                aria-pressed={
                  preset.value.start === dates[0] &&
                  preset.value.end === dates[1]
                }
                onClick={() => choose(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
        <Calendar
          {...calendarModeProps}
          calOnValueChange={choose}
          calMin={dtpMin}
          calMax={dtpMax}
          calIsDateDisabled={dtpIsDateDisabled}
          calFirstDayOfWeek={dtpFirstDayOfWeek}
          calLocale={dtpLocale}
          calLabels={labels}
          calHasAutoFocus
        />
      </Popover.Content>
    </Popover>
  );
}

export { DatePicker };
export type {
  DatePickerLabels,
  DatePickerProps,
  DatePickerRangeProps,
  DatePickerSingleProps,
  DateRangePreset,
};
