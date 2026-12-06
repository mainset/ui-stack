import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A floating panel (popover content, menus): surface, border, shadow. Positioned by script
 * (`position: fixed` + inline `top` / `left`); `data-state="open" | "closed"` animates it.
 */
const POPOVER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-popover',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { POPOVER__CLASS_NAME_CONFIG };
