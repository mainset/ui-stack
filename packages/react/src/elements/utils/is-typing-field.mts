const TYPING_FIELD_SELECTOR =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const NOT_TYPED_INPUT_TYPES: readonly string[] = [
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
];

/** Whether {target} is a field somebody types in, or something inside one */
const isTypingField = (target: EventTarget | null) => {
  const field =
    target instanceof Element ? target.closest(TYPING_FIELD_SELECTOR) : null;

  return (
    field !== null &&
    !(
      field instanceof HTMLInputElement &&
      NOT_TYPED_INPUT_TYPES.includes(field.type)
    )
  );
};

export { isTypingField };
