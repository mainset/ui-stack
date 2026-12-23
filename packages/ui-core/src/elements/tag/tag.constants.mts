import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A small value the person chose and can take away: a filter, a recipient, a chosen option.
 * `ms-tag` > `__label` (cut with an ellipsis past the maximum width) and, when it's removable,
 * a `__remove` button. A status is a badge (`ms-badge`), not a tag.
 */
const TAG__CLASS_NAME_CONFIG = {
  baseClass: 'ms-tag',
  classNameDefinitionByPropName: {
    // value-mapped
    tagSize: {
      modifier: 'size',
      options: ['sm', 'base'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { TAG__CLASS_NAME_CONFIG };
