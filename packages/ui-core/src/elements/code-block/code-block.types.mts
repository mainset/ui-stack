import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { CODE_BLOCK__CLASS_NAME_CONFIG } from './code-block.constants.mjs';

interface CodeBlockStyleProps {
  // boolean
  /** Long lines wrap instead of scrolling */
  cdbIsWrapped?:
    | ExtractClassNameFromPropOptions<
        typeof CODE_BLOCK__CLASS_NAME_CONFIG,
        'cdbIsWrapped'
      >
    | null
    | undefined;
}

export type { CodeBlockStyleProps };
