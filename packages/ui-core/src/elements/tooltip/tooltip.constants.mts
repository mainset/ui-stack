import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/** A short description (`role="tooltip"`) of its trigger, `hidden` until hover / focus */
const TOOLTIP__CLASS_NAME_CONFIG = {
  baseClass: 'ms-tooltip',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { TOOLTIP__CLASS_NAME_CONFIG };
