'use client';

import React from 'react';

interface ComboboxFormFieldsProps {
  name: string | undefined;
  form: string | undefined;
  disabled: boolean;
  isMultiple: boolean;
  values: readonly string[];
}

/** What the form submits, as native fields do: an empty single choice is `''`, no tags nothing */
function ComboboxFormFields({
  name,
  form,
  disabled,
  isMultiple,
  values,
}: ComboboxFormFieldsProps) {
  if (!name) return null;

  return (isMultiple ? values : [values[0] ?? '']).map((value) => (
    <input
      key={value}
      type="hidden"
      name={name}
      value={value}
      form={form}
      disabled={disabled}
    />
  ));
}

export { ComboboxFormFields };
