import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * The facts of one thing (created, region, plan), a row each: `dl.ms-description-list` >
 * `div.__item` > `dt.__term` and `dd.__value`.
 */
const DESCRIPTION_LIST__CLASS_NAME_CONFIG = {
  baseClass: 'ms-description-list',
  classNameDefinitionByPropName: {
    // boolean
    // a hairline between rows
    dlsIsDivided: {
      modifier: 'divided',
      options: [true, false],
    },
    // value-mapped
    // `row`: the value beside its term, under it in a list too narrow for both; `stacked`: always under
    dlsLayout: {
      modifier: 'layout',
      options: ['row', 'stacked'],
      defaultValue: 'row',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { DESCRIPTION_LIST__CLASS_NAME_CONFIG };
