import type React from 'react';

/**
 * Whether the key belongs to an IME composition (Japanese, Chinese…), where Enter and Escape
 * answer the IME, not us.
 * NOTE: Safari ends the composition before that last keydown, and only its `keyCode` 229 tells
 */
const isComposing = (event: KeyboardEvent | React.KeyboardEvent) => {
  const nativeEvent = 'nativeEvent' in event ? event.nativeEvent : event;

  return nativeEvent.isComposing || nativeEvent.keyCode === 229;
};

export { isComposing };
