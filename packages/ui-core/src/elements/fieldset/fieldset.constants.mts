import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: its legend, hint and error are the field's (`ms-label`, `ms-field__hint`, `ms-field__error`)
import '../field/field.constants.mjs';

/**
 * A group of choices or fields under one name: `fieldset.ms-fieldset` >
 * `legend.ms-fieldset__legend.ms-label`, an optional `.ms-field__hint`, the group in
 * `.ms-fieldset__content` and an optional `.ms-field__error`.
 */
const FIELDSET__CLASS_NAME_CONFIG = {
  baseClass: 'ms-fieldset',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { FIELDSET__CLASS_NAME_CONFIG };
