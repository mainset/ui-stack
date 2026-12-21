import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A frame that shows an HTML document nobody vetted (an email body): `div.ms-html-preview` >
 * `iframe.__frame`, `--ms-html-preview-height` tall (set it: a sandboxed frame can't be measured),
 * as wide as `hpvViewport` (the box, or a phone's width centered in it), on a white canvas in both
 * schemes. The frame is the safety: `sandbox=""`, `referrerpolicy="no-referrer"`, and a `srcdoc`
 * that starts with a Content-Security-Policy `meta` (see the docs); these classes only frame it.
 */
const HTML_PREVIEW__CLASS_NAME_CONFIG = {
  baseClass: 'ms-html-preview',
  classNameDefinitionByPropName: {
    // value-mapped
    hpvViewport: {
      modifier: 'viewport',
      options: ['desktop', 'mobile'],
      defaultValue: 'desktop',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { HTML_PREVIEW__CLASS_NAME_CONFIG };
