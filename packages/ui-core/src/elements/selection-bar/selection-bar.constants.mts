import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * What to do with the selected rows: `div.ms-selection-bar[data-state]` > `__summary` (the
 * `__count`, a button that clears the selection) + `__actions`. It goes after the list it's about,
 * in the same parent, and sticks to the bottom of the viewport while that list is in view.
 * NOTE: keep it and its `__count` (`role="status"`) on the page while `data-state="closed"`, empty:
 * a screen reader announces only what changes in an element it already knows.
 */
const SELECTION_BAR__CLASS_NAME_CONFIG = {
  baseClass: 'ms-selection-bar',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { SELECTION_BAR__CLASS_NAME_CONFIG };
