import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A message in a tone: `ms-alert` + a surface (`surfaceRecipe({ srfTheme, srfVariant })`),
 * with `__icon`, `__content` (`__title`, `__description`), `__actions` and an optional close
 * `ms-button--icon` at the end
 */
const ALERT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-alert',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { ALERT__CLASS_NAME_CONFIG };
