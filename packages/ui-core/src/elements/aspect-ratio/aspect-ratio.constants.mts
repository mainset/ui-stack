import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A box of a fixed width : height ratio (`aspRatio`, written `16-9` for 16:9) whose media child
 * (`img`, `video`, `iframe`, `picture`, or any element) fills it, cropped (`aspFit: cover`) or
 * letterboxed (`contain`). Reserves the space before the media loads, so nothing shifts.
 */
const ASPECT_RATIO__CLASS_NAME_CONFIG = {
  baseClass: 'ms-aspect-ratio',
  classNameDefinitionByPropName: {
    // value-mapped
    aspRatio: {
      modifier: 'ratio',
      options: ['1-1', '4-3', '3-2', '16-10', '16-9', '21-9'],
      defaultValue: '16-9',
    },
    aspFit: {
      modifier: 'fit',
      options: ['cover', 'contain'],
      defaultValue: 'cover',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { ASPECT_RATIO__CLASS_NAME_CONFIG };
