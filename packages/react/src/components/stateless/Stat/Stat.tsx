import type { Tone } from '@mainset/ui-core';
import { STAT__CLASS_NAME_CONFIG, cnx, toneRecipe } from '@mainset/ui-core';
import React from 'react';

const { baseClass: STAT } = STAT__CLASS_NAME_CONFIG;

type StatProps = Omit<React.ComponentPropsWithRef<'dl'>, 'children'> & {
  /** What the number is, e.g. "Delivered" */
  sttLabel: React.ReactNode;
  /** The number (written in `sttLocale`), or any text: "0.4%", "1.2 s" */
  sttValue: React.ReactNode;
  /** After the value, smaller, e.g. "emails" */
  sttUnit?: React.ReactNode;
  /** Under the value: a period ("Last 30 days") or a change ("+4% on last week") */
  sttHint?: React.ReactNode;
  /** Colors the hint, for a change that's good or bad news; its words still have to say which */
  sttHintTone?: Tone | undefined;
  /**
   * The locale a number `sttValue` is written in. Give the page's language: the default is the
   * runtime's, which may differ between the server and the browser
   */
  sttLocale?: string | undefined;
  /** How a number `sttValue` is written, e.g. `{ style: 'percent' }` */
  sttFormatOptions?: Intl.NumberFormatOptions | undefined;
};

/**
 * A labelled number for a dashboard: a muted label over a large value, an optional unit after
 * it and a hint under it. A `dl` of its own (the label is the term, the value and the hint
 * describe it), so it needs no list around it; lay several out in a `Grid`, on cards or not.
 *
 * @example
 * <Stat sttLabel="Delivered" sttValue={12480} sttUnit="emails" sttHint="+4% on last week" sttHintTone="success" />
 */
function Stat({
  sttLabel,
  sttValue,
  sttUnit,
  sttHint,
  sttHintTone,
  sttLocale,
  sttFormatOptions,

  className,
  ...props
}: StatProps) {
  const value =
    typeof sttValue === 'number'
      ? new Intl.NumberFormat(sttLocale, sttFormatOptions).format(sttValue)
      : sttValue;

  return (
    <dl className={cnx(className, STAT)} {...props}>
      <dt className={`${STAT}__label`}>{sttLabel}</dt>
      <dd className={`${STAT}__value`}>
        {value}
        {/* NOTE: a space, so the value and the unit aren't read as one word */}
        {sttUnit && (
          <>
            {' '}
            <span className={`${STAT}__unit`}>{sttUnit}</span>
          </>
        )}
      </dd>
      {sttHint && (
        <dd
          className={cnx(
            `${STAT}__hint`,
            sttHintTone && [`${STAT}__hint--toned`, toneRecipe(sttHintTone)],
          )}
        >
          {sttHint}
        </dd>
      )}
    </dl>
  );
}

export { Stat };
export type { StatProps };
