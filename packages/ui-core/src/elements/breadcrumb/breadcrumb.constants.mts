import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * `nav.ms-breadcrumb` > `ol.__list` > `li.__item`s, each a `__link` (the current page: a
 * `span` with `aria-current="page"`) followed by an `aria-hidden` `__separator`, except the last.
 * NOTE: `/` reads the same both ways; `›` (U+203A) is mirrored by the browser in RTL text.
 */
const BREADCRUMB__CLASS_NAME_CONFIG = {
  baseClass: 'ms-breadcrumb',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { BREADCRUMB__CLASS_NAME_CONFIG };
