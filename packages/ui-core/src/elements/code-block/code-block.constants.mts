import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A block of code: `.ms-code-block` > an optional `__header` (a `__title`: the file or the
 * language, and a copy button) and `pre.__pre` > `code.__code`. Without a header the copy button
 * goes in a `__copy` after the `pre`, in a column of its own. No syntax highlighting: put a
 * highlighter's markup in the `code`.
 */
const CODE_BLOCK__CLASS_NAME_CONFIG = {
  baseClass: 'ms-code-block',
  classNameDefinitionByPropName: {
    // boolean
    // long lines wrap instead of scrolling
    cdbIsWrapped: {
      modifier: 'wrapped',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { CODE_BLOCK__CLASS_NAME_CONFIG };
