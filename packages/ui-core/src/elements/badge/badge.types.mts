import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { BADGE__CLASS_NAME_CONFIG } from './badge.constants.mjs';

interface BadgeStyleProps {
  // value-mapped
  /** `sm`: 20px, in small text; `base`: 24px */
  bdgSize?:
    | ExtractClassNameFromPropOptions<
        typeof BADGE__CLASS_NAME_CONFIG,
        'bdgSize'
      >
    | null
    | undefined;
}

export type { BadgeStyleProps };
