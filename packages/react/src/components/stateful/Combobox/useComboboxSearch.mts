'use client';

import React from 'react';

import { foldText, searchByText } from '../utils/search-by-text.mjs';
import type {
  ComboboxFilter,
  ComboboxOption,
  ComboboxOwnProps,
} from './combobox.types.mjs';

const filterByLabel: ComboboxFilter = (options, query) =>
  searchByText(options, query, (option) => option.label);

/** What is typed, and the options it leaves */
function useComboboxSearch({
  cmbOptions,
  cmbInputValue,
  cmbOnInputChange,
  cmbFilter = filterByLabel,
  cmbAllowsCustomValue = false,
  cmbGetCustomLabel = (text) => `Add “${text}”`,
  values,
  knownOptions,
}: Pick<
  ComboboxOwnProps,
  | 'cmbOptions'
  | 'cmbInputValue'
  | 'cmbOnInputChange'
  | 'cmbFilter'
  | 'cmbAllowsCustomValue'
  | 'cmbGetCustomLabel'
> & {
  values: readonly string[];
  knownOptions: ReadonlyMap<string, ComboboxOption>;
}) {
  const [uncontrolledQuery, setUncontrolledQuery] = React.useState('');
  const query = cmbInputValue ?? uncontrolledQuery;

  const setQuery = (nextQuery: string) => {
    if (nextQuery === query) return;
    if (cmbInputValue === undefined) setUncontrolledQuery(nextQuery);
    cmbOnInputChange?.(nextQuery);
  };

  const foundOptions = React.useMemo(
    () => (cmbFilter && query ? cmbFilter(cmbOptions, query) : cmbOptions),
    [cmbFilter, cmbOptions, query],
  );

  const text = query.trim();
  const isTextAnOption =
    values.includes(text) ||
    knownOptions.has(text) ||
    foundOptions.some((option) => foldText(option.label) === foldText(text));
  const customText = cmbAllowsCustomValue && !isTextAnOption ? text : '';

  const shownOptions = React.useMemo(
    () =>
      customText
        ? [
            ...foundOptions,
            // NOTE: a group of its own (without a label), so it stays the last row
            {
              value: customText,
              label: cmbGetCustomLabel(customText),
              group: '',
            },
          ]
        : foundOptions,
    // NOTE: not on {cmbGetCustomLabel}, an inline function in most apps
    [foundOptions, customText],
  );

  return { query, setQuery, foundOptions, shownOptions, customText };
}

export { useComboboxSearch };
