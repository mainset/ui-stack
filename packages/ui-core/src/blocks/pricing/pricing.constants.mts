import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/** Plans side by side: `ul.ms-block-pricing` > `li.ms-card.ms-block-pricing__plan` each */
const BLOCK_PRICING__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-pricing',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

/**
 * A plan's four rows: `__header` (its name, a badge, who it's for), `__price`, `__action` and
 * `__features`. In a browser with `subgrid` (2023) they line up from plan to plan.
 */
const BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG = {
  baseClass: 'ms-block-pricing__plan',
  classNameDefinitionByPropName: {
    // boolean
    // the plan to look at first: its frame in the tone
    blPrcIsHighlighted: {
      modifier: 'highlighted',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export {
  BLOCK_PRICING__CLASS_NAME_CONFIG,
  BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG,
};
