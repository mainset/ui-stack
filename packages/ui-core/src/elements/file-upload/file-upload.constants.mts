import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: the progress of a file, and the button that removes it
import '../button/button.constants.mjs';
import '../progress/progress.constants.mjs';

/**
 * A place to choose files or drop them: `label.ms-file-upload` > the native `__input` (over the
 * whole zone, so a drop works without script), `__frame` (draws the edge in the input's state),
 * `__icon` and `__text` (`__title`, `__hint`, `__files`: what the input holds).
 * `data-dragging` on the label highlights it.
 * Beside it, the files the page holds: `ul.ms-file-upload__list` > `__item` (`__name`, `__meta`,
 * a button; under them an `ms-progress` or the `__error`).
 */
const FILE_UPLOAD__CLASS_NAME_CONFIG = {
  baseClass: 'ms-file-upload',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { FILE_UPLOAD__CLASS_NAME_CONFIG };
