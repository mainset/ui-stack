'use client';

import type { ControlStyleProps } from '@mainset/ui-core';
import { COMBOBOX__CLASS_NAME_CONFIG } from '@mainset/ui-core';
import React from 'react';

import { Tag } from '../../stateless/Tag/index.mjs';
import type { ComboboxOption } from './combobox.types.mjs';

const { baseClass: COMBOBOX } = COMBOBOX__CLASS_NAME_CONFIG;

interface ComboboxChosenProps extends ControlStyleProps {
  isMultiple: boolean;
  isSearching: boolean;
  /** Whether the tags have their × */
  isEditable: boolean;
  options: readonly ComboboxOption[];
  removeLabel: string | undefined;
  onRemove: (value: string, removeButton: HTMLButtonElement) => void;
}

/** What is chosen, before the input: the tags, or a single option's icon (the input has its label) */
function ComboboxChosen({
  isMultiple,
  isSearching,
  isEditable,
  options,
  ctlSize,
  removeLabel,
  onRemove,
}: ComboboxChosenProps) {
  if (!isMultiple) {
    const icon = options[0]?.icon;

    // NOTE: the typed text isn't that option's
    return icon && !isSearching ? (
      <span className={`${COMBOBOX}__icon`} aria-hidden="true">
        {icon}
      </span>
    ) : null;
  }

  return options.map(({ value, label }) => (
    <Tag
      key={value}
      tagSize={ctlSize === 'xs' || ctlSize === 'sm' ? 'sm' : 'base'}
      tagRemoveLabel={removeLabel}
      tagOnRemove={
        isEditable ? (event) => onRemove(value, event.currentTarget) : undefined
      }
    >
      {label}
    </Tag>
  ));
}

export { ComboboxChosen };
