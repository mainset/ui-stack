import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * `ms-tabs` wraps a `__list` (`role="tablist"`) of `__tab` buttons (`role="tab"`,
 * `aria-selected`) and their `__panel`s (`role="tabpanel"`). The selected tab is in the current
 * tone (`ms-tone-*` on any ancestor re-colors it).
 */
const TABS__CLASS_NAME_CONFIG = {
  baseClass: 'ms-tabs',
  classNameDefinitionByPropName: {
    // value-mapped
    tbsOrientation: {
      modifier: 'orientation',
      options: ['horizontal', 'vertical'],
      defaultValue: 'horizontal',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { TABS__CLASS_NAME_CONFIG };
