import type { ExtractClassNameFromPropOptions } from '../../utils/index.mjs';
import { HTML_PREVIEW__CLASS_NAME_CONFIG } from './html-preview.constants.mjs';

interface HtmlPreviewStyleProps {
  // value-mapped
  /** The frame's width: `desktop` (the whole box) or `mobile` (a phone's, centered) */
  hpvViewport?:
    | ExtractClassNameFromPropOptions<
        typeof HTML_PREVIEW__CLASS_NAME_CONFIG,
        'hpvViewport'
      >
    | null
    | undefined;
}

export type { HtmlPreviewStyleProps };
