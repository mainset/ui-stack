import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { BUTTON_GROUP__CLASS_NAME_CONFIG } from './button-group.constants.mjs';

interface ButtonGroupStyleProps {
  // boolean
  /** One under the other, all as wide as the widest */
  btgIsVertical?:
    | ExtractClassNameFromPropOptions<
        typeof BUTTON_GROUP__CLASS_NAME_CONFIG,
        'btgIsVertical'
      >
    | null
    | undefined;
}

export type { ButtonGroupStyleProps };
