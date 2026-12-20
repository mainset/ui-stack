import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { BACKGROUND__CLASS_NAME_CONFIG } from './background.constants.mjs';

interface BackgroundStyleProps {
  // value-mapped: a tone, or the scheme's `sunken` / `default` / `raised` / `muted`
  bgColor?:
    | ExtractClassNameFromPropOptions<
        typeof BACKGROUND__CLASS_NAME_CONFIG,
        'bgColor'
      >
    | null
    | undefined;
}

export type { BackgroundStyleProps };
