// NOTE: CSS is attached to the module that defines the class-name config (always consumed),
// so bundlers keep it when tree-shaking re-exports through the side-effect-free `index.mjs`.
// Foundation (tokens + base styles) goes first; bundlers dedupe it across elements.
import '../../styles/foundation.scss';
import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: sized by the control tokens, so a segmented control lines up with buttons and inputs
import '../control/control.constants.mjs';
import './segmented-control-normalize.scss';
import './segmented-control.scss';

/**
 * One choice out of a few, as a row of segments on a recessed track: a group of native radios
 * (`role="radiogroup"` on the track, one `name`), so it submits and resets with its form, works
 * without JS, and arrow keys move the choice (mirrored in RTL sections).
 * `ms-segmented-control` > `label.__item` > `input.__input[type="radio"]` + `span.__label`.
 * As tall as a control of the same size: the track's padding and border come off the segments.
 */
const SEGMENTED_CONTROL__CLASS_NAME_CONFIG = {
  baseClass: 'ms-segmented-control',
  classNameDefinitionByPropName: {
    // boolean
    // the track fills its container, the segments share it equally
    sgcIsFullWidth: {
      modifier: 'full-width',
      options: [true, false],
    },
    // value-mapped
    sgcSize: {
      modifier: 'size',
      options: ['sm', 'base', 'lg'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;

export { SEGMENTED_CONTROL__CLASS_NAME_CONFIG };
