import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
import { SIZE_PLAIN__ELEMENT_OPTIONS } from '../elements.constants.mjs';

/** A spinning ring in the current text color (`currentcolor`) */
const SPINNER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-spinner',
  classNameDefinitionByPropName: {
    // value-mapped
    spnSize: {
      modifier: 'size',
      options: SIZE_PLAIN__ELEMENT_OPTIONS,
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { SPINNER__CLASS_NAME_CONFIG };
