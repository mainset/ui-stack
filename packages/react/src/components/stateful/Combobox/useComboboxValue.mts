'use client';

import React from 'react';

import type { ComboboxControl, ComboboxOption } from './combobox.types.mjs';

type ComboboxValue = string | null | undefined | readonly string[];

const toValues = (value: ComboboxValue) =>
  typeof value === 'string' ? [value] : (value ?? []);

/** What is chosen, one value or several: always a list here, the app gets what it asked for */
function useComboboxValue({
  cmbOptions,
  cmbIsMultiple,
  cmbValue,
  cmbDefaultValue,
  cmbOnValueChange,
  form,
  controlRef,
}: {
  cmbOptions: readonly ComboboxOption[];
  cmbIsMultiple: boolean;
  cmbValue: ComboboxValue;
  cmbDefaultValue: ComboboxValue;
  // NOTE: the props are a union, its two callbacks can't be told apart here
  cmbOnValueChange: ((value: never) => void) | undefined;
  form: string | undefined;
  controlRef: React.RefObject<ComboboxControl | null>;
}) {
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState(cmbDefaultValue);
  const values = toValues(
    cmbValue === undefined ? uncontrolledValue : cmbValue,
  );

  const setValues = (nextValues: string[]) => {
    const nextValue = cmbIsMultiple ? nextValues : (nextValues[0] ?? null);
    if (cmbValue === undefined) setUncontrolledValue(nextValue);
    cmbOnValueChange?.(nextValue as never);
  };

  // Every option seen so far: what was chosen keeps its label when the app loads other options
  const [knownOptions] = React.useState(
    () => new Map<string, ComboboxOption>(),
  );
  React.useMemo(() => {
    cmbOptions.forEach((option) => knownOptions.set(option.value, option));
  }, [cmbOptions, knownOptions]);

  // An uncontrolled choice resets with its form, as native fields do
  React.useEffect(() => {
    const parentForm = controlRef.current?.form;
    const handleReset = () => setUncontrolledValue(cmbDefaultValue);

    parentForm?.addEventListener('reset', handleReset);
    return () => parentForm?.removeEventListener('reset', handleReset);
  }, [form, cmbDefaultValue, controlRef]);

  return {
    values,
    setValues,
    chosenOptions: values.map(
      (value) => knownOptions.get(value) ?? { value, label: value },
    ),
    knownOptions,
  };
}

export { useComboboxValue };
