import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: a toast is an alert
import '../alert/alert.constants.mjs';

/**
 * A toast: `ms-alert ms-toast` + a surface, inside an `ms-toast-region` list.
 * `data-state="open" | "closed"` runs the enter / exit animation.
 */
const TOAST__CLASS_NAME_CONFIG = {
  baseClass: 'ms-toast',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { TOAST__CLASS_NAME_CONFIG };
