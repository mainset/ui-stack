import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A labelled number on a dashboard (sent today, the bounce rate): `dl.ms-stat` > `dt.__label`,
 * `dd.__value` (the number, and a `__unit` after it) and an optional `dd.__hint` (a period, a
 * change: "+4% on last week"). `__hint--toned` + `ms-tone-*` colors the hint; its words carry the
 * news, the color only adds to them. Put several in a grid (`ms-grid`), on cards or not.
 */
const STAT__CLASS_NAME_CONFIG = {
  baseClass: 'ms-stat',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { STAT__CLASS_NAME_CONFIG };
