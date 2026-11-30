// NOTE: CSS is attached to the module that defines the class-name config (always consumed),
// so bundlers keep it when tree-shaking re-exports through the side-effect-free `index.mjs`.
// Foundation (tokens + base styles) goes first; bundlers dedupe it across elements.
import '../../styles/foundation.scss';
import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: the surface before the card, so the card's radius wins on an element that is both
import '../surface/surface.scss';
import './card-normalize.scss';
import './card.scss';

/**
 * A panel on the page: surface background, a subtle hairline, card radius and padding, all
 * `--ms-card-*` tokens. A surface variant on the same element (`ms-surface--variant-*` and a
 * tone) paints a toned card instead; `bgColor` / `brdColor` utilities win over both.
 */
const CARD__CLASS_NAME_CONFIG = {
  baseClass: 'ms-card',
  classNameDefinitionByPropName: {
    // boolean
    crdIsFlush: {
      modifier: 'flush',
      options: [true, false],
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { CARD__CLASS_NAME_CONFIG };
