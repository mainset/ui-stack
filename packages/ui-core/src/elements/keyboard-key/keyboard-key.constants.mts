import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A key or a shortcut: `<kbd class="ms-keyboard-key">⌘K</kbd>`. One key per element; a combination is
 * several, e.g. `<kbd class="ms-keyboard-key">Ctrl</kbd> + <kbd class="ms-keyboard-key">K</kbd>`.
 */
const KEYBOARD_KEY__CLASS_NAME_CONFIG = {
  baseClass: 'ms-keyboard-key',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { KEYBOARD_KEY__CLASS_NAME_CONFIG };
