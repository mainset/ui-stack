import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
import {
  COLOR__ELEMENT_OPTIONS,
  SIZE_EXTENDED__ELEMENT_OPTIONS,
  SIZE_PLAIN__ELEMENT_OPTIONS,
} from '../elements.constants.mjs';

const BORDER__CLASS_NAME_CONFIG = {
  baseClass: 'ms-border',
  classNameDefinitionByPropName: {
    // value-mapped
    brdColor: {
      modifier: 'color',
      // `subtle` / `default` / `strong`: the color scheme's neutral hairlines (dividers, card
      // edges), not tones
      options: [...COLOR__ELEMENT_OPTIONS, 'subtle', 'default', 'strong'],
      // defaultValue: 'transparent',
    },
    brdRadius: {
      modifier: 'radius',
      options: [
        // static
        'pill',
        'circle',
        // dynamic
        ...SIZE_EXTENDED__ELEMENT_OPTIONS,
      ],
    },
    brdStyle: {
      modifier: 'style',
      options: ['solid', 'dashed', 'dotted', 'double'],
      // defaultValue: 'solid',
    },
    brdWidth: {
      modifier: 'width',
      options: SIZE_PLAIN__ELEMENT_OPTIONS,
      // defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { BORDER__CLASS_NAME_CONFIG };
