import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A short label: a status, a count, "New". On a surface (`badgeRecipe()`), which paints it in a
 * tone; without a variant it's a quiet, neutral one. As wide as its text, in one line.
 */
const BADGE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-badge',
  classNameDefinitionByPropName: {
    // value-mapped
    bdgSize: {
      modifier: 'size',
      options: ['sm', 'base'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { BADGE__CLASS_NAME_CONFIG };
