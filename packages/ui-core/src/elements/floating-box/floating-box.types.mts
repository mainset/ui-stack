import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { FLOATING_BOX__WRAPPER__CLASS_NAME_CONFIG } from './floating-box.constants.mjs';

interface FloatingBoxWrapperStyleProps {
  // value-mapped
  flbDirection?:
    | ExtractClassNameFromPropOptions<
        typeof FLOATING_BOX__WRAPPER__CLASS_NAME_CONFIG,
        'flbDirection'
      >
    | null
    | undefined;
  flbAlignment?:
    | ExtractClassNameFromPropOptions<
        typeof FLOATING_BOX__WRAPPER__CLASS_NAME_CONFIG,
        'flbAlignment'
      >
    | null
    | undefined;
  flbPlacement?:
    | ExtractClassNameFromPropOptions<
        typeof FLOATING_BOX__WRAPPER__CLASS_NAME_CONFIG,
        'flbPlacement'
      >
    | null
    | undefined;
  flbPosition?:
    | ExtractClassNameFromPropOptions<
        typeof FLOATING_BOX__WRAPPER__CLASS_NAME_CONFIG,
        'flbPosition'
      >
    | null
    | undefined;
}

export type { FloatingBoxWrapperStyleProps };
