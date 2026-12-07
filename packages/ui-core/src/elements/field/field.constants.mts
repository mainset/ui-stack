import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/** A form `<label>`; `--required` appends a decorative asterisk (use `required` on the input) */
const LABEL__CLASS_NAME_CONFIG = {
  baseClass: 'ms-label',
  classNameDefinitionByPropName: {
    // boolean
    lblIsRequired: {
      modifier: 'required',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

/**
 * Label + control + hint + error, stacked:
 * `.ms-field` > `.ms-label`, the control, `.ms-field__hint`, `.ms-field__error`.
 */
const FIELD__CLASS_NAME_CONFIG = {
  baseClass: 'ms-field',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { FIELD__CLASS_NAME_CONFIG, LABEL__CLASS_NAME_CONFIG };
