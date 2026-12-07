import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
import { SIZE_PLAIN__ELEMENT_OPTIONS } from '../elements.constants.mjs';

const LAYOUT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-layout',
  classNameDefinitionByPropName: {
    // value-mapped
    layJustify: {
      modifier: 'justify-content',
      options: [
        'flex-start',
        'center',
        'flex-end',
        'space-between',
        'space-around',
        'space-evenly',
      ],
      responsive: 'class',
    },
    layAlign: {
      modifier: 'align-items',
      options: ['flex-start', 'center', 'flex-end', 'stretch', 'baseline'],
      responsive: 'class',
    },
    layGapSize: {
      modifier: 'gap-size',
      options: SIZE_PLAIN__ELEMENT_OPTIONS,
      // many options: per-breakpoint values are CSS variables, not option × breakpoint classes
      responsive: 'css-var',
      cssValue:
        'var(--ms-space-layout-row-{option}) var(--ms-space-layout-column-{option})',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { LAYOUT__CLASS_NAME_CONFIG };
