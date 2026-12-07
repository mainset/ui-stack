import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A code span in running text: `<code class="ms-code">`. Sized in `em`, so it fits any text
 * size. A code block is an app's own (syntax highlighting differs per app).
 */
const CODE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-code',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { CODE__CLASS_NAME_CONFIG };
