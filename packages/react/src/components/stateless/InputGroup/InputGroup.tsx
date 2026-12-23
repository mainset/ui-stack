'use client';

import type { ControlStyleProps } from '@mainset/ui-core';
import {
  CONTROL__CLASS_NAME_CONFIG,
  INPUT_GROUP__CLASS_NAME_CONFIG,
  cnx,
  composeClassNames,
} from '@mainset/ui-core';
import React from 'react';

import type { InputProps } from '../../../elements/Input/index.mjs';
import { mergeRefs } from '../../../elements/utils/index.mjs';
import { CloseButton } from '../CloseButton/index.mjs';

const { baseClass: INPUT_GROUP } = INPUT_GROUP__CLASS_NAME_CONFIG;

// What reacts to a click itself; anywhere else in the frame a click goes to the input
const INTERACTIVE_SELECTOR = 'a, button, input, label, select, [tabindex]';

type InputGroupProps = Omit<React.ComponentPropsWithRef<'div'>, 'children'> &
  ControlStyleProps & {
    /** Before the input: an icon, a prefix ("https://"), a small button */
    ingStart?: React.ReactNode;
    /** After the input: a unit ("EUR"), a keyboard key, a small button */
    ingEnd?: React.ReactNode;
    /** Adds a × while the input has a value: it empties the input, focuses it, then calls this */
    ingOnClear?: (() => void) | undefined;
    /** The accessible name of the × @default 'Clear' */
    ingClearLabel?: string | undefined;
    /** For the input, as are `id`, `aria-describedby` and `aria-invalid`: a `Field` gives them */
    required?: boolean | undefined;
    /** One `Input` */
    children: React.ReactElement<InputProps>;
  };

/** Empties a native input as typing would, so React's `onChange` runs, controlled or not */
function clearInput(input: HTMLInputElement) {
  // NOTE: the prototype's setter: React tracks the one on the element, and would see no change
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, '');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.focus();
}

const isText = (node: React.ReactNode) =>
  typeof node === 'string' || typeof node === 'number';

/**
 * One field frame around an `Input` with things inside it: an icon, a prefix, a unit, a small
 * button (`btnIsIcon btnSize="xs"`). A click on an icon or a text focuses the input, and a text
 * describes it to assistive tech. Looks and behaves like the `Input` alone in every state; works
 * in a `Field`.
 *
 * @example
 * <Field fldLabel="Domain">
 *   <InputGroup ingStart="https://">
 *     <Input name="domain" placeholder="example.com" />
 *   </InputGroup>
 * </Field>
 */
function InputGroup({
  ctlSize,
  ingStart,
  ingEnd,
  ingOnClear,
  ingClearLabel = 'Clear',

  id,
  required,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  className,
  onMouseDown,
  children,
  ...props
}: InputGroupProps) {
  const addonId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const input = children.props;
  const inputOwnRef = input.ref;
  const setInputRef = React.useMemo(
    () => mergeRefs(inputRef, inputOwnRef),
    [inputOwnRef],
  );

  const size = ctlSize ?? input.ctlSize;
  const startId = isText(ingStart) ? `${addonId}-start` : undefined;
  const endId = isText(ingEnd) ? `${addonId}-end` : undefined;
  const hasClear = Boolean(ingOnClear) && !input.disabled && !input.readOnly;

  return (
    <div
      className={cnx(
        className,
        composeClassNames(
          [CONTROL__CLASS_NAME_CONFIG, INPUT_GROUP__CLASS_NAME_CONFIG],
          { ctlSize: size, ingIsDisabled: input.disabled },
        ),
      )}
      {...props}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (
          event.defaultPrevented ||
          (event.target as Element).closest(INTERACTIVE_SELECTOR)
        )
          return;

        // NOTE: prevented, or the press takes the focus away again
        event.preventDefault();
        inputRef.current?.focus();
      }}
    >
      {ingStart && (
        <span id={startId} className={`${INPUT_GROUP}__start`}>
          {ingStart}
        </span>
      )}
      {React.cloneElement(children, {
        ref: setInputRef,
        ctlSize: size,
        id: id ?? input.id,
        required: required ?? input.required,
        'aria-describedby':
          [startId, endId, input['aria-describedby'], describedBy]
            .filter(Boolean)
            .join(' ') || undefined,
        'aria-invalid': invalid ?? input['aria-invalid'],
        // NOTE: the × hides while the placeholder shows, which takes a placeholder
        placeholder: input.placeholder || (hasClear ? ' ' : undefined),
      })}
      <span className={`${INPUT_GROUP}__frame`} aria-hidden="true" />
      {(hasClear || ingEnd) && (
        <span className={`${INPUT_GROUP}__end`}>
          {hasClear && (
            <CloseButton
              className={`${INPUT_GROUP}__clear`}
              aria-label={ingClearLabel}
              btnSize="xs"
              onClick={() => {
                if (inputRef.current) clearInput(inputRef.current);
                ingOnClear?.();
              }}
            />
          )}
          {isText(ingEnd) ? <span id={endId}>{ingEnd}</span> : ingEnd}
        </span>
      )}
    </div>
  );
}

export { InputGroup };
export type { InputGroupProps };
