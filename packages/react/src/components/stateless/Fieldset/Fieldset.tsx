import {
  FIELDSET__CLASS_NAME_CONFIG,
  FIELD__CLASS_NAME_CONFIG,
  LABEL__CLASS_NAME_CONFIG,
  cnx,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: FIELD } = FIELD__CLASS_NAME_CONFIG;
const { baseClass: FIELDSET } = FIELDSET__CLASS_NAME_CONFIG;
const { baseClass: LABEL } = LABEL__CLASS_NAME_CONFIG;

type FieldsetProps = React.ComponentPropsWithRef<'fieldset'> & {
  /** The question the group answers, e.g. "Send the reminder by" */
  fdsLegend: React.ReactNode;
  /** Help text under the legend, read before the choices */
  fdsHint?: React.ReactNode;
  /** Error message under the group */
  fdsError?: React.ReactNode;
  /**
   * Marks the legend with an asterisk. A `fieldset` can't be `required` itself: put `required` on
   * its radios or fields
   */
  fdsIsRequired?: boolean | undefined;
};

/**
 * A native `fieldset` and `legend` for controls that belong together (checkboxes, radios, the
 * fields of an address), with the look of a `Field`. The hint and the error describe the group
 * (`aria-describedby`); `disabled` disables everything in it.
 *
 * @example
 * <Fieldset fdsLegend="Notify me about" fdsHint="By email" fdsError={errors.topics}>
 *   <Checkbox name="topics" value="deploys">Failed deploys</Checkbox>
 *   <Checkbox name="topics" value="billing">Invoices</Checkbox>
 * </Fieldset>
 */
function Fieldset({
  fdsLegend,
  fdsHint,
  fdsError,
  fdsIsRequired,
  className,
  children,
  'aria-describedby': ariaDescribedBy,
  ...props
}: FieldsetProps) {
  const baseId = React.useId();
  const hintId = fdsHint ? `${baseId}-hint` : undefined;
  const hasError =
    fdsError !== undefined && fdsError !== null && fdsError !== false;
  const errorId = hasError ? `${baseId}-error` : undefined;

  const describedBy = [ariaDescribedBy, hintId, errorId]
    .filter(Boolean)
    .join(' ');

  return (
    <fieldset
      className={cnx(className, FIELDSET)}
      aria-describedby={describedBy || undefined}
      {...props}
    >
      <legend
        className={cnx(
          `${FIELDSET}__legend`,
          LABEL,
          fdsIsRequired && `${LABEL}--required`,
        )}
      >
        {fdsLegend}
      </legend>
      {fdsHint && (
        <p className={`${FIELD}__hint`} id={hintId}>
          {fdsHint}
        </p>
      )}
      <div className={`${FIELDSET}__content`}>{children}</div>
      {hasError && (
        <p className={`${FIELD}__error`} id={errorId}>
          {fdsError}
        </p>
      )}
    </fieldset>
  );
}

export { Fieldset };
export type { FieldsetProps };
