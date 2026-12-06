import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a menu is a popover panel
import '../popover/popover.constants.mjs';

/**
 * A menu (`role="menu"`) on a popover: `ms-popover ms-menu` > `__item`s (`role="menuitem"`),
 * `__separator`s and groups with a `__group-label`. `__item--toned` + `ms-tone-*` colors an item
 * (e.g. a destructive one).
 */
const MENU__CLASS_NAME_CONFIG = {
  baseClass: 'ms-menu',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { MENU__CLASS_NAME_CONFIG };
