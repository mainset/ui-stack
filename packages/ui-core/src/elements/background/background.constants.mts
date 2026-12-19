import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
import { COLOR__ELEMENT_OPTIONS } from '../elements.constants.mjs';

const BACKGROUND__CLASS_NAME_CONFIG = {
  baseClass: 'ms-background',
  classNameDefinitionByPropName: {
    // value-mapped
    bgColor: {
      modifier: 'color',
      // the color scheme's own backgrounds, by elevation: `sunken` (an alternating section, a
      // well), `default` (the page), `raised` (cards, popovers), and `fill` (a quiet fill: hover,
      // stripes, inline code). Not tones: they follow light / dark and never take a tone's tint
      // NOTE: `fill`, not `muted`: that name is a tone's, whose `solid` is a mid gray
      options: [
        ...COLOR__ELEMENT_OPTIONS,
        'sunken',
        'default',
        'raised',
        'fill',
      ],
      // defaultValue: 'transparent',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { BACKGROUND__CLASS_NAME_CONFIG };
