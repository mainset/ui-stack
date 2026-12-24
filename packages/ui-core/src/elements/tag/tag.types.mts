import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { TAG__CLASS_NAME_CONFIG } from './tag.constants.mjs';

interface TagStyleProps {
  // value-mapped
  /** `sm`: 20px, in small text; `base`: 24px */
  tagSize?:
    | ExtractClassNameFromPropOptions<typeof TAG__CLASS_NAME_CONFIG, 'tagSize'>
    | null
    | undefined;
}

export type { TagStyleProps };
