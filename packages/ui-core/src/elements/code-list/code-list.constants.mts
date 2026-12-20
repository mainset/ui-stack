import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * Short codes to keep or type in, numbered (recovery codes, backup codes, license keys):
 * `ol.ms-code-list` > `li.ms-code-list__item`s, in as many columns as fit. Each item is numbered
 * by a CSS counter; put the code itself in a `code` inside it.
 */
const CODE_LIST__CLASS_NAME_CONFIG = {
  baseClass: 'ms-code-list',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { CODE_LIST__CLASS_NAME_CONFIG };
