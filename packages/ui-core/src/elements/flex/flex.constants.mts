import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

const FLEX_CONTAINER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-flex',
  classNameDefinitionByPropName: {
    // css-based
    flxDisplay: {
      modifier: 'display',
      // `none` hides it; responsive, e.g. `{ base: 'none', lg: 'flex' }` shows it from `lg` up
      options: ['flex', 'inline-flex', 'none'],
      defaultValue: 'flex',
      responsive: 'class',
    },
    flxDirection: {
      modifier: 'flex-direction',
      options: ['row', 'row-reverse', 'column', 'column-reverse'],
      responsive: 'class',
    },
    flxWrap: {
      modifier: 'flex-wrap',
      options: ['nowrap', 'wrap', 'wrap-reverse'],
      responsive: 'class',
    },
  },
} as const satisfies ClassNameFromPropConfig;

const FLEX_ITEM__CLASS_NAME_CONFIG = {
  baseClass: 'ms-flex__item',
  classNameDefinitionByPropName: {
    // value-mapped
    flxGrow: {
      modifier: 'flex-grow',
      options: ['initial', 1],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { FLEX_CONTAINER__CLASS_NAME_CONFIG, FLEX_ITEM__CLASS_NAME_CONFIG };
