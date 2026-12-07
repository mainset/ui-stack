import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: an input is always a control too (size, invalid state), so its CSS comes along
import '../control/control.constants.mjs';

/** Text-like `<input>`, `<textarea>` and native `<select>`, on top of `.ms-control` (sizes) */
const INPUT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-input',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/** Wrapper of a native `<select class="ms-input">`, drawing its chevron */
const SELECT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-select',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { INPUT__CLASS_NAME_CONFIG, SELECT__CLASS_NAME_CONFIG };
