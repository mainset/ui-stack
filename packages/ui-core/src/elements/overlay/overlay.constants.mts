import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * The fixed positioner of a dialog / drawer, above the backdrop. `start` / `end` are inline
 * edges (they follow `dir`), `top` / `bottom` block edges.
 */
const OVERLAY__CLASS_NAME_CONFIG = {
  baseClass: 'ms-overlay',
  classNameDefinitionByPropName: {
    // value-mapped
    ovrPlacement: {
      modifier: 'placement',
      options: ['center', 'start', 'end', 'top', 'bottom'],
      defaultValue: 'center',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { OVERLAY__CLASS_NAME_CONFIG };
