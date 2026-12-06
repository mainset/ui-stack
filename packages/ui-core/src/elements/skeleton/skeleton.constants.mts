import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A placeholder while content loads: a `text` line, a `rect` or a `circle`. With children, it
 * takes their size and hides them; `ms-skeleton-lines` holds several `text` lines, the last one
 * shorter. Decorative (`aria-hidden="true"`): mark the loading region
 * `aria-busy="true"` instead.
 */
const SKELETON__CLASS_NAME_CONFIG = {
  baseClass: 'ms-skeleton',
  classNameDefinitionByPropName: {
    // value-mapped
    sklVariant: {
      modifier: 'variant',
      options: ['text', 'rect', 'circle'],
      defaultValue: 'rect',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { SKELETON__CLASS_NAME_CONFIG };
