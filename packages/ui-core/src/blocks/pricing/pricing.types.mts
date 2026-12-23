import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG } from './pricing.constants.mjs';

interface BlockPricingPlanStyleProps {
  // boolean
  /** The plan to look at first: its frame in the tone */
  blPrcIsHighlighted?:
    | ExtractClassNameFromPropOptions<
        typeof BLOCK_PRICING_PLAN__CLASS_NAME_CONFIG,
        'blPrcIsHighlighted'
      >
    | null
    | undefined;
}

export type { BlockPricingPlanStyleProps };
