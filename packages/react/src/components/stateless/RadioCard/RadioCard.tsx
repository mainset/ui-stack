import { CHOICE__CLASS_NAME_CONFIG, composeClassNames } from '@mainset/ui-core';
import React from 'react';

import { Radio } from '../../../elements/Choice/index.mjs';

const { baseClass: CHOICE } = CHOICE__CLASS_NAME_CONFIG;

type RadioCardProps = Omit<
  React.ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & {
  /** What it stands for, e.g. "Standard" */
  children: React.ReactNode;
  /** A word more under it, e.g. "2 CPU, 4 GB" */
  rdcHint?: React.ReactNode;
};

/**
 * One of a few options that need a word more than a radio has room for (a plan, a machine size, a
 * visibility): a native radio in a card, all of it clickable, the picked one outlined in the tone.
 * Group them by `name`, in a fieldset with a legend; `className` / `ref` go on the `<input>`.
 *
 * @example
 * <RadioCard name="machine" value="standard" rdcHint="2 CPU, 4 GB" defaultChecked>
 *   Standard
 * </RadioCard>
 */
function RadioCard({ children, rdcHint, ...props }: RadioCardProps) {
  return (
    <label
      className={composeClassNames([CHOICE__CLASS_NAME_CONFIG], {
        chcIsCard: true,
      })}
    >
      <Radio {...props} />
      <span>
        {children}
        {rdcHint && <span className={`${CHOICE}__hint`}>{rdcHint}</span>}
      </span>
    </label>
  );
}

export { RadioCard };
export type { RadioCardProps };
