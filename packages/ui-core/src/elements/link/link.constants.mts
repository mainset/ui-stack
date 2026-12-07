import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/** A text link in the current tone's `text` color (`--ms-tone-text`, primary by default) */
const LINK__CLASS_NAME_CONFIG = {
  baseClass: 'ms-link',
  classNameDefinitionByPropName: {
    // value-mapped
    lnkUnderline: {
      modifier: 'underline',
      // `always` for links inside running text (WCAG 1.4.1: not by color alone)
      options: ['always', 'hover', 'none'],
      defaultValue: 'always',
    },
    // boolean
    // The whole nearest `ms-link-area` (a card) becomes the link's click target; its focus ring
    // goes around that area. One stretched link per area; other links in it need
    // `position: relative` (and a `z-index`) to stay clickable.
    lnkIsStretched: {
      modifier: 'stretched',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { LINK__CLASS_NAME_CONFIG };
