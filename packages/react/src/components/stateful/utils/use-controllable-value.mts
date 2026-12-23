'use client';

import React from 'react';

/**
 * A value the component keeps itself (from {defaultValue}) or, once {value} is given, the caller
 * does. The setter reports every change to {onValueChange}, and only changes.
 */
function useControllableValue<T>(
  value: T | undefined,
  defaultValue: T,
  onValueChange: ((value: T) => void) | undefined,
) {
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<T>(defaultValue);
  const currentValue = value === undefined ? uncontrolledValue : value;

  const setValue = (nextValue: T) => {
    if (Object.is(nextValue, currentValue)) return;
    if (value === undefined) setUncontrolledValue(nextValue);
    onValueChange?.(nextValue);
  };

  return [currentValue, setValue] as const;
}

export { useControllableValue };
