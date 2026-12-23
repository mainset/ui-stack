import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A code span in running text: `<code class="ms-code">`. Sized in `em`, so it fits any text
 * size. For a block of code, see `ms-code-block`.
 */
const CODE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-code',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { CODE__CLASS_NAME_CONFIG };
