import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a dialog with a search field over a menu's rows
import '../dialog/dialog.constants.mjs';
import '../menu/menu.constants.mjs';

/**
 * A search over everything one can do or open: `ms-dialog ms-command-palette` > `__search` (an
 * icon, the `__input`, a close `ms-button--icon`) and a scrolling `__list` with a `listbox` of
 * `ms-menu__item`s.
 */
const COMMAND_PALETTE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-command-palette',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { COMMAND_PALETTE__CLASS_NAME_CONFIG };
