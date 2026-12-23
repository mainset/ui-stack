'use client';

import React from 'react';

import { Spinner } from '../../../elements/Spinner/index.mjs';
import { CloseButton } from '../../stateless/CloseButton/index.mjs';

interface ComboboxFieldEndProps {
  isLoading: boolean;
  isClearable: boolean;
  clearLabel: string | undefined;
  onClear: () => void;
}

/** What stands before the chevron: the spinner, and the × that takes the choice away */
function ComboboxFieldEnd({
  isLoading,
  isClearable,
  clearLabel = 'Clear',
  onClear,
}: ComboboxFieldEndProps) {
  return (
    <>
      {isLoading && <Spinner spnSize="sm" aria-hidden="true" />}
      {isClearable && (
        <CloseButton
          btnSize="xs"
          aria-label={clearLabel}
          // NOTE: Escape does it from the keyboard, so it isn't a stop of its own
          tabIndex={-1}
          onClick={onClear}
        />
      )}
    </>
  );
}

export { ComboboxFieldEnd };
