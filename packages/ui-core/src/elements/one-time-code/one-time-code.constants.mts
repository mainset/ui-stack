import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: its cells are sized like controls and look like inputs
import '../input/input.constants.mjs';

/**
 * A short code in one cell per character: `.ms-control.ms-one-time-code` > one real `__input`
 * over all of them, then the drawn `__cell`s. The input's own text is transparent; a script
 * writes the characters into the cells and marks the one(s) being typed with `data-active`.
 * `__cell--split` starts the second half of a code, a wider gap away.
 */
const ONE_TIME_CODE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-one-time-code',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { ONE_TIME_CODE__CLASS_NAME_CONFIG };
