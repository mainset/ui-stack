import type { Tone } from '@mainset/ui-core';
import {
  METER__CLASS_NAME_CONFIG,
  PROGRESS__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
  toneRecipe,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: METER } = METER__CLASS_NAME_CONFIG;

/** The amount and the limit, written in the meter's locale */
interface MeterFormatted {
  value: string;
  /** `undefined` without a limit */
  limit: string | undefined;
}

type MeterProps = Omit<
  React.ComponentPropsWithRef<'div'>,
  'children' | 'role'
> & {
  /** What is counted, e.g. "Recipients this month": the meter's accessible name */
  mtrLabel: React.ReactNode;
  /** The amount used */
  mtrValue: number;
  /** The most there can be; without it, the amount alone: no bar, no meter */
  mtrLimit?: number | null | undefined;
  /** Written after the numbers, e.g. "recipients" */
  mtrUnit?: string | undefined;
  /**
   * The locale the numbers are written in. Give the page's language: the default is the
   * runtime's, which may differ between the server and the browser
   */
  mtrLocale?: string | undefined;
  /** How the numbers are written, e.g. `{ style: 'unit', unit: 'gigabyte' }` */
  mtrFormatOptions?: Intl.NumberFormatOptions | undefined;
  /** The share of the limit from which the bar is a warning, `Infinity` for never @default 0.8 */
  mtrWarningAt?: number | undefined;
  /** The share of the limit from which the bar is an error, `Infinity` for never @default 1 */
  mtrErrorAt?: number | undefined;
  /** The bar's tone below `mtrWarningAt` @default the inherited one */
  mtrTone?: Tone | undefined;
  /**
   * The amount as text, shown and read as the meter's value
   * @default ({ value, limit }) => `${value} / ${limit} ${mtrUnit}` (`${value} ${mtrUnit}` without a limit)
   */
  mtrGetValueText?: ((formatted: MeterFormatted) => string) | undefined;
};

const valueTextWith =
  (unit: string | undefined) =>
  ({ value, limit }: MeterFormatted) =>
    [limit === undefined ? value : `${value} / ${limit}`, unit]
      .filter(Boolean)
      .join(' ');

/**
 * An amount used against a limit (recipients this month, storage): the label and the amount
 * ("1,234 / 5,000 recipients", in `mtrLocale`), and a bar that turns `warning` from 80% of the
 * limit and `error` at it. It's a `role="meter"` (a measurement in a range, not a task's
 * progress) named by its label; over the limit its value stays at the maximum and the text tells
 * the real amount. Without `mtrLimit` it shows the amount alone.
 *
 * @example
 * <Meter mtrLabel="This month" mtrValue={sent} mtrLimit={plan.limit} mtrUnit="recipients" />
 */
function Meter({
  mtrLabel,
  mtrValue,
  mtrLimit,
  mtrUnit,
  mtrLocale,
  mtrFormatOptions,
  mtrWarningAt = 0.8,
  mtrErrorAt = 1,
  mtrTone,
  mtrGetValueText = valueTextWith(mtrUnit),

  className,
  ...props
}: MeterProps) {
  const labelId = React.useId();
  const numberFormat = new Intl.NumberFormat(mtrLocale, mtrFormatOptions);
  const value = Math.max(0, mtrValue);
  const limit =
    mtrLimit === undefined || mtrLimit === null
      ? undefined
      : Math.max(0, mtrLimit);
  const valueText = mtrGetValueText({
    value: numberFormat.format(value),
    limit: limit === undefined ? undefined : numberFormat.format(limit),
  });

  if (limit === undefined) {
    return (
      <div className={cnx(className, METER)} {...props}>
        <span className={`${METER}__label`}>{mtrLabel}</span>
        <span className={`${METER}__value`}>{valueText}</span>
      </div>
    );
  }

  // NOTE: a used-up limit of 0 is full, an unused one empty
  const ratio = limit > 0 ? value / limit : value > 0 ? 1 : 0;
  let tone = mtrTone;
  if (ratio >= mtrErrorAt) tone = 'error';
  else if (ratio >= mtrWarningAt) tone = 'warning';

  return (
    <div
      role="meter"
      aria-labelledby={labelId}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={Math.min(value, limit)}
      aria-valuetext={valueText}
      className={cnx(className, METER)}
      {...props}
    >
      <span className={`${METER}__label`} id={labelId}>
        {mtrLabel}
      </span>
      <span className={`${METER}__value`}>{valueText}</span>
      <div
        className={cnx(
          composeClassNames([PROGRESS__CLASS_NAME_CONFIG], { prgSize: 'sm' }),
          toneRecipe(tone),
        )}
        style={
          { '--ms-progress-value': Math.min(ratio, 1) } as React.CSSProperties
        }
      >
        <span className="ms-progress__bar" />
      </div>
    </div>
  );
}

export { Meter };
export type { MeterFormatted, MeterProps };
