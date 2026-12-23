import type { Tone } from '@mainset/ui-core';
import {
  PROGRESS__CLASS_NAME_CONFIG,
  USAGE_METER__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
  toneRecipe,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: USAGE_METER } = USAGE_METER__CLASS_NAME_CONFIG;

/** The amount and the limit, written in the meter's locale */
interface UsageMeterFormatted {
  value: string;
  /** `undefined` without a limit */
  limit: string | undefined;
}

type UsageMeterProps = Omit<
  React.ComponentPropsWithRef<'div'>,
  'children' | 'role'
> & {
  /** What is counted, e.g. "Recipients this month": the meter's accessible name */
  usmLabel: React.ReactNode;
  /** The amount used */
  usmValue: number;
  /** The most there can be; without it, the amount alone: no bar, no meter */
  usmLimit?: number | null | undefined;
  /** Written after the numbers, e.g. "recipients" */
  usmUnit?: string | undefined;
  /**
   * The locale the numbers are written in. Give the page's language: the default is the
   * runtime's, which may differ between the server and the browser
   */
  usmLocale?: string | undefined;
  /** How the numbers are written, e.g. `{ style: 'unit', unit: 'gigabyte' }` */
  usmFormatOptions?: Intl.NumberFormatOptions | undefined;
  /** The share of the limit from which the bar is a warning @default 0.8 */
  usmWarningAt?: number | undefined;
  /** The share of the limit from which the bar is an error @default 1 */
  usmErrorAt?: number | undefined;
  /** The bar's tone below `usmWarningAt` @default the inherited one */
  usmTone?: Tone | undefined;
  /**
   * The amount as text, shown and read as the meter's value
   * @default ({ value, limit }) => `${value} / ${limit} ${usmUnit}` (`${value} ${usmUnit}` without a limit)
   */
  usmGetValueText?: ((formatted: UsageMeterFormatted) => string) | undefined;
};

const valueTextWith =
  (unit: string | undefined) =>
  ({ value, limit }: UsageMeterFormatted) =>
    [limit === undefined ? value : `${value} / ${limit}`, unit]
      .filter(Boolean)
      .join(' ');

/**
 * An amount used against a limit (recipients this month, storage): the label and the amount
 * ("1,234 / 5,000 recipients", in `usmLocale`), and a bar that turns `warning` from 80% of the
 * limit and `error` at it. It's a `role="meter"` (a measurement in a range, not a task's
 * progress) named by its label; over the limit its value stays at the maximum and the text tells
 * the real amount. Without `usmLimit` it shows the amount alone.
 *
 * @example
 * <UsageMeter usmLabel="This month" usmValue={sent} usmLimit={plan.limit} usmUnit="recipients" />
 */
function UsageMeter({
  usmLabel,
  usmValue,
  usmLimit,
  usmUnit,
  usmLocale,
  usmFormatOptions,
  usmWarningAt = 0.8,
  usmErrorAt = 1,
  usmTone,
  usmGetValueText = valueTextWith(usmUnit),

  className,
  ...props
}: UsageMeterProps) {
  const labelId = React.useId();
  const numberFormat = new Intl.NumberFormat(usmLocale, usmFormatOptions);
  const value = Math.max(0, usmValue);
  const limit =
    usmLimit === undefined || usmLimit === null
      ? undefined
      : Math.max(0, usmLimit);
  const valueText = usmGetValueText({
    value: numberFormat.format(value),
    limit: limit === undefined ? undefined : numberFormat.format(limit),
  });

  if (limit === undefined) {
    return (
      <div className={cnx(className, USAGE_METER)} {...props}>
        <span className={`${USAGE_METER}__label`}>{usmLabel}</span>
        <span className={`${USAGE_METER}__value`}>{valueText}</span>
      </div>
    );
  }

  // NOTE: a used-up limit of 0 is full, an unused one empty
  const ratio = limit > 0 ? value / limit : value > 0 ? 1 : 0;
  let tone = usmTone;
  if (ratio >= usmErrorAt) tone = 'error';
  else if (ratio >= usmWarningAt) tone = 'warning';

  return (
    <div
      role="meter"
      aria-labelledby={labelId}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={Math.min(value, limit)}
      aria-valuetext={valueText}
      className={cnx(className, USAGE_METER)}
      {...props}
    >
      <span className={`${USAGE_METER}__label`} id={labelId}>
        {usmLabel}
      </span>
      <span className={`${USAGE_METER}__value`}>{valueText}</span>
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

export { UsageMeter };
export type { UsageMeterFormatted, UsageMeterProps };
