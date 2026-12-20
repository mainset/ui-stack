'use client';

import type { SegmentedControlStyleProps } from '@mainset/ui-core';
import {
  SEGMENTED_CONTROL__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: SEGMENTED_CONTROL } = SEGMENTED_CONTROL__CLASS_NAME_CONFIG;

type SegmentedControlOption<V extends string> = {
  value: V;
  label: React.ReactNode;
  /** The option's accessible name, when `label` is only an icon */
  ariaLabel?: string | undefined;
  isDisabled?: boolean | undefined;
};

type SegmentedControlProps<V extends string> = Omit<
  React.ComponentPropsWithRef<'div'>,
  'onChange' | 'defaultValue'
> &
  SegmentedControlStyleProps & {
    sgcOptions: readonly SegmentedControlOption<V>[];
    /**
     * The selected option (controlled: the value lives with you); `null` selects none, e.g. while
     * the value isn't known yet (a theme read on the client, after a server render)
     */
    sgcValue: V | null;
    sgcOnChange: (value: V) => void;
    /** The radios' `name`, the field it submits as in a form (default: generated) */
    sgcName?: string | undefined;
  };

/**
 * One choice out of a few, as segments on a recessed track: a `radiogroup` of native radios, so
 * arrow keys move the choice (mirrored in RTL sections), Tab enters the group once, and it
 * submits with its form under `sgcName`. Controlled: it renders `sgcValue` and reports a new
 * choice through `sgcOnChange`, keeping no state of its own. Name the group with `aria-label`,
 * and an icon-only option with its `ariaLabel`.
 *
 * @example
 * <SegmentedControl
 *   aria-label="Accent"
 *   sgcOptions={[{ value: 'violet', label: 'Violet' }, { value: 'orange', label: 'Orange' }]}
 *   sgcValue={accent}
 *   sgcOnChange={setAccent}
 * />
 */
function SegmentedControl<V extends string>({
  sgcOptions,
  sgcValue,
  sgcOnChange,
  sgcName,

  className,
  ...props
}: SegmentedControlProps<V>) {
  const generatedName = React.useId();
  const name = sgcName ?? generatedName;
  const [classNames, restProps] = extractClassNamesFromProps(
    [SEGMENTED_CONTROL__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <div
      role="radiogroup"
      className={cnx(className, classNames)}
      {...restProps}
    >
      {sgcOptions.map((option) => (
        <label key={option.value} className={`${SEGMENTED_CONTROL}__item`}>
          <input
            type="radio"
            className={`${SEGMENTED_CONTROL}__input`}
            name={name}
            value={option.value}
            checked={option.value === sgcValue}
            disabled={option.isDisabled}
            aria-label={option.ariaLabel}
            onChange={() => sgcOnChange(option.value)}
          />
          <span className={`${SEGMENTED_CONTROL}__label`}>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export { SegmentedControl };
export type { SegmentedControlOption, SegmentedControlProps };
