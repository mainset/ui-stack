import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { CARD__CLASS_NAME_CONFIG } from './card.constants.mjs';

interface CardStyleProps {
  // boolean
  /** No padding: the content reaches the edges (a table, an accordion), clipped to the corners */
  crdIsFlush?:
    | ExtractClassNameFromPropOptions<
        typeof CARD__CLASS_NAME_CONFIG,
        'crdIsFlush'
      >
    | null
    | undefined;
}

export type { CardStyleProps };
