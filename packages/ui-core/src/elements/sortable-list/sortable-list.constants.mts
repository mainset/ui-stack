import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A list put in order by hand: `div.ms-sortable-list` > `ul.__items` > `li.__item`, each with a
 * `__handle` anywhere in it, then a visually hidden `role="status"` that says where an item went.
 * While one is dragged it has `data-state="dragging"`, and the item it is over has
 * `data-drop="before"` or `"after"`: a line on the side it will land on.
 * NOTE: the handle is a `span` with `role="button"`: Firefox starts no drag from a `<button>`.
 */
const SORTABLE_LIST__CLASS_NAME_CONFIG = {
  baseClass: 'ms-sortable-list',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { SORTABLE_LIST__CLASS_NAME_CONFIG };
