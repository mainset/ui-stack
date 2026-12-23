import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { EMPTY_STATE__CLASS_NAME_CONFIG } from './empty-state.constants.mjs';

interface EmptyStateStyleProps {
  // value-mapped
  /** `sm`: inside a card or a table cell; `base`: a whole page area */
  empSize?:
    | ExtractClassNameFromPropOptions<
        typeof EMPTY_STATE__CLASS_NAME_CONFIG,
        'empSize'
      >
    | null
    | undefined;
}

export type { EmptyStateStyleProps };
