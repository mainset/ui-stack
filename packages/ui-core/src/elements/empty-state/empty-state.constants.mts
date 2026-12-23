import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * What a list, a table or a card shows when it has nothing, or couldn't load it:
 * `.ms-empty-state` > an optional `__icon` (decorative), `__title`, `__description` (one or two
 * sentences) and `__actions`. It has no border or background: it sits in a card or a table.
 * `__icon--toned` + `ms-tone-*` colors the icon.
 */
const EMPTY_STATE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-empty-state',
  classNameDefinitionByPropName: {
    // value-mapped
    // `sm` inside a card or a table cell, `base` for a whole page area
    empSize: {
      modifier: 'size',
      options: ['sm', 'base'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { EMPTY_STATE__CLASS_NAME_CONFIG };
