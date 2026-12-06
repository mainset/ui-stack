import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
import { SIZE_PLAIN__ELEMENT_OPTIONS } from '../elements.constants.mjs';

const CONTROL__CLASS_NAME_CONFIG = {
  baseClass: 'ms-control',
  classNameDefinitionByPropName: {
    // value-mapped
    ctlSize: {
      modifier: 'size',
      options: SIZE_PLAIN__ELEMENT_OPTIONS,
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { CONTROL__CLASS_NAME_CONFIG };
