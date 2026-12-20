import type { ClassNameFromPropConfig } from '../../utils/index.mjs';

/**
 * A vertical list of events, in order (a message's delivery, an audit log): `ol.ms-timeline` >
 * `li.__item`s, each an `aria-hidden` `__marker` and a `__content` with a `__title`, a
 * `time.__time` (with `datetime`) and a `__detail`. A line runs from each marker to the next.
 * `__item--toned` + `ms-tone-*` colors the marker; without it the marker is neutral. The marker
 * is decorative: say what happened in the title. For where someone is in a flow, use `ms-steps`.
 */
const TIMELINE__CLASS_NAME_CONFIG = {
  baseClass: 'ms-timeline',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { TIMELINE__CLASS_NAME_CONFIG };
