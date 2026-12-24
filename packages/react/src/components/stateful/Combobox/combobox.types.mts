import type { ControlStyleProps } from '@mainset/ui-core';
import type React from 'react';

import type { ListboxOption } from '../Listbox/index.mjs';

type ComboboxOption = ListboxOption & { value: string };

type ComboboxFilter = (
  options: readonly ComboboxOption[],
  query: string,
) => readonly ComboboxOption[];

type ComboboxControl = HTMLInputElement | HTMLButtonElement;

type ComboboxOwnProps = ControlStyleProps & {
  /**
   * What can be chosen: `value` (unique), `label`, and optionally `description`, `icon`, `group`,
   * `isDisabled`. Keep the array stable between renders (a constant, state, `useMemo`)
   */
  cmbOptions: readonly ComboboxOption[];
  /** The typed text (controlled), for options the app loads; pair it with {cmbOnInputChange} */
  cmbInputValue?: string | undefined;
  /** The typed text changed; `''` when the search is over (something was chosen, it closed) */
  cmbOnInputChange?: ((inputValue: string) => void) | undefined;
  /**
   * The options to show for a typed text. `null`: {cmbOptions} are the results already
   * @default those whose label has every typed word, ignoring case and accents, word starts first
   */
  cmbFilter?: ComboboxFilter | null | undefined;
  /** The app is loading options: a spinner in the field, {cmbLoadingLabel} while there are none */
  cmbIsLoading?: boolean | undefined;
  /** Adds a last row that chooses the typed text itself @default false */
  cmbAllowsCustomValue?: boolean | undefined;
  /** `false`: a custom select, with nothing to type in; letters jump to an option @default true */
  cmbIsSearchable?: boolean | undefined;
  /** A × in the field (and Escape while it's closed) takes the choice away @default false */
  cmbIsClearable?: boolean | undefined;
  cmbPlaceholder?: string | undefined;
  /** @default 'No results' */
  cmbEmptyLabel?: string | undefined;
  /** @default 'Loading…' */
  cmbLoadingLabel?: string | undefined;
  /** The × of the field @default 'Clear' */
  cmbClearLabel?: string | undefined;
  /** The × of a tag, read with its text ("Remove Warsaw") @default 'Remove' */
  cmbRemoveLabel?: string | undefined;
  /** The row of {cmbAllowsCustomValue} @default (text) => `Add “${text}”` */
  cmbGetCustomLabel?: ((text: string) => string) | undefined;
  /** Announced as one types @default (count) => `${count} results` */
  cmbGetResultsLabel?: ((count: number) => string) | undefined;
};

type ComboboxSingleProps = {
  cmbIsMultiple?: false | undefined;
  /** The chosen option's `value` (controlled), `null` for none; pair it with {cmbOnValueChange} */
  cmbValue?: string | null | undefined;
  /** Chosen on first render, and after the form's reset (uncontrolled) */
  cmbDefaultValue?: string | null | undefined;
  cmbOnValueChange?: ((value: string | null) => void) | undefined;
};

type ComboboxMultipleProps = {
  /** Several values, as tags inside the field */
  cmbIsMultiple: true;
  /** The chosen options' `value`s (controlled); pair it with {cmbOnValueChange} */
  cmbValue?: readonly string[] | undefined;
  /** Chosen on first render, and after the form's reset (uncontrolled) */
  cmbDefaultValue?: readonly string[] | undefined;
  cmbOnValueChange?: ((value: string[]) => void) | undefined;
};

type ComboboxProps = Omit<
  React.ComponentPropsWithoutRef<'input'>,
  | 'children'
  | 'defaultValue'
  | 'list'
  | 'multiple'
  | 'onChange'
  | 'placeholder'
  | 'size'
  | 'type'
  | 'value'
> &
  ComboboxOwnProps &
  (ComboboxSingleProps | ComboboxMultipleProps) & {
    /** The `<input>`, or the `<button>` of a custom select ({cmbIsSearchable} off) */
    ref?: React.Ref<ComboboxControl> | undefined;
  };

export type {
  ComboboxControl,
  ComboboxFilter,
  ComboboxOption,
  ComboboxOwnProps,
  ComboboxProps,
};
