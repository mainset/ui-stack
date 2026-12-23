import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * The top of a page or of a section: an optional `__breadcrumb`, then a `__text` (the `__title` row
 * with an `ms-heading` and a badge, and a sentence under it) with the `__actions` beside it, or
 * under it where there's no room for both.
 */
const BLOCK_PAGE_HEADER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-page-header',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { BLOCK_PAGE_HEADER__CLASS_NAME_CONFIG };
