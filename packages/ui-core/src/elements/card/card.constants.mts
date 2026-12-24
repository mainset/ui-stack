import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

// NOTE: the surface before the card, so the card's radius wins on an element that is both

/**
 * A panel on the page: surface background, a subtle hairline, card radius and padding, all
 * `--ms-card-*` tokens. A surface variant on the same element (`ms-surface--variant-*` and a
 * tone) paints a toned card instead; `bgColor` / `brdColor` utilities win over both.
 * `--flush` has no padding: its content reaches the edges, or sits in a `__body` over a `__footer`.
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
