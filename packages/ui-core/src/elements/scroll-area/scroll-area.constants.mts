import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A box that scrolls what doesn't fit in it, instead of the page. Its size comes from around it: a
 * `max-block-size`, or a flex / grid parent with a height.
 */
const SCROLL_AREA__CLASS_NAME_CONFIG = {
  baseClass: 'ms-scroll-area',
  classNameDefinitionByPropName: {
    // value-mapped
    scrAxis: {
      modifier: 'axis',
      // `none` doesn't scroll; responsive, e.g. `{ base: 'none', lg: 'block' }` scrolls from `lg` up
      options: ['none', 'block', 'inline', 'both'],
      defaultValue: 'block',
      responsive: 'class',
    },
    scrScrollbar: {
      modifier: 'scrollbar',
      // `hover`: a thin bar whose thumb shows while the pointer or the focus is in the area
      options: ['auto', 'hover'],
      defaultValue: 'auto',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { SCROLL_AREA__CLASS_NAME_CONFIG };
