import type { TagStyleProps } from '@mainset/ui-core';
import {
  TAG__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

const { baseClass: TAG } = TAG__CLASS_NAME_CONFIG;

type TagProps = React.ComponentPropsWithRef<'span'> &
  TagStyleProps & {
    /** Shows a × button that calls it: take the tag away there */
    tagOnRemove?:
      ((event: React.MouseEvent<HTMLButtonElement>) => void) | undefined;
    /** The × button's name, read together with the tag's text ("Remove Production") @default 'Remove' */
    tagRemoveLabel?: string | undefined;
  };

/**
 * A small value the person chose and can take away: a filter, a recipient, a chosen option.
 * A longer text is cut with an ellipsis. For a status ("Live", "Failed") use a `Badge`.
 *
 * @example <Tag tagOnRemove={() => removeFilter('env')}>Production</Tag>
 */
function Tag({
  tagOnRemove,
  tagRemoveLabel = 'Remove',

  className,
  children,
  ...props
}: TagProps) {
  const id = React.useId();
  const [classNames, restProps] = extractClassNamesFromProps(
    [TAG__CLASS_NAME_CONFIG],
    props,
  );

  return (
    <span className={cnx(className, classNames)} {...restProps}>
      <span className={`${TAG}__label`} id={`${id}-label`}>
        {children}
      </span>
      {tagOnRemove && (
        <button
          type="button"
          className={`${TAG}__remove`}
          id={`${id}-remove`}
          aria-label={tagRemoveLabel}
          // NOTE: named by its own label and the tag's text, whatever the text is made of
          aria-labelledby={`${id}-remove ${id}-label`}
          onClick={tagOnRemove}
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      )}
    </span>
  );
}

export { Tag };
export type { TagProps };
