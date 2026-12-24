'use client';

import { COMBOBOX__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import type { ComboboxControl as ComboboxControlElement } from './combobox.types.mjs';

const { baseClass: COMBOBOX } = COMBOBOX__CLASS_NAME_CONFIG;

type ComboboxControlProps = Omit<
  React.ComponentPropsWithoutRef<'input'>,
  'onKeyDown'
> & {
  isSearchable: boolean;
  isMultiple: boolean;
  isSearching: boolean;
  isOpen: boolean;
  hasValue: boolean;
  query: string;
  /** The label of a single choice */
  chosenLabel: string | undefined;
  listboxId: string;
  /** The DOM id of the active row */
  activeId: string | undefined;
  onKeyDown: React.KeyboardEventHandler<ComboboxControlElement>;
  onTextChange: (text: string) => void;
  controlRef: React.RefObject<ComboboxControlElement | null>;
  ref: React.Ref<ComboboxControlElement>;
};

/** What has the focus and the `combobox` role: an input, or a button when nothing can be typed */
function ComboboxControl({
  isSearchable,
  isMultiple,
  isSearching,
  isOpen,
  hasValue,
  query,
  chosenLabel = '',
  listboxId,
  activeId,
  onTextChange,
  controlRef,
  placeholder,
  required,
  readOnly,
  ...props
}: ComboboxControlProps) {
  const controlProps = {
    ...props,
    role: 'combobox',
    className: `${COMBOBOX}__input`,
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? listboxId : undefined,
    'aria-activedescendant': isOpen ? activeId : undefined,
    'aria-required': required || undefined,
    'aria-readonly': readOnly || undefined,
  };

  if (isSearchable) {
    return (
      <input
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...(controlProps as React.ComponentProps<'input'>)}
        type="text"
        aria-autocomplete="list"
        readOnly={readOnly}
        // NOTE: tags are values too, though the input itself is empty beside them
        required={required && !hasValue}
        placeholder={isMultiple && hasValue ? undefined : placeholder}
        // NOTE: beside tags it's as wide as its text, to stay in their row while it fits
        size={isMultiple ? query.length + 1 : undefined}
        value={isSearching || query ? query : chosenLabel}
        onChange={(event) => onTextChange(event.target.value)}
      />
    );
  }

  return (
    <>
      <button
        {...(controlProps as unknown as React.ComponentProps<'button'>)}
        type="button"
        // NOTE: Firefox clicks a button when Space comes up, though its keydown was handled
        onKeyUp={(event) => {
          if (event.key === ' ') event.preventDefault();
        }}
      >
        {chosenLabel ||
          (!hasValue && placeholder && (
            <span className={`${COMBOBOX}__placeholder`}>{placeholder}</span>
          ))}
      </button>
      {required && (
        <input
          className={`${COMBOBOX}__validation`}
          tabIndex={-1}
          aria-hidden="true"
          form={props.form}
          disabled={props.disabled}
          required
          value={hasValue ? 'chosen' : ''}
          onChange={() => undefined}
          onFocus={() => controlRef.current?.focus()}
        />
      )}
    </>
  );
}

export { ComboboxControl };
