import type {
  HoverStyleProps,
  SpacingStyleProps,
  TextStyleProps,
} from '@mainset/ui-core';
import { TEXT_BASE__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import type { PolymorphicProps } from '../utils/index.mjs';
import { splitStyleProps } from '../utils/index.mjs';

type TextSectionElementType =
  | 'span'
  | 'p'
  | 'div'
  | 'strong'
  | 'em'
  | 'small'
  | 'code'
  | 'mark'
  | 'time'
  | 'abbr'
  | 'label'
  | 'figcaption'
  | 'blockquote';

type TextSectionProps<C extends TextSectionElementType = 'span'> =
  PolymorphicProps<
    'txtAs',
    C,
    TextStyleProps & Partial<SpacingStyleProps> & HoverStyleProps
  >;

/**
 * Text with the `txt*` utilities (size, weight, color, align…) and spacing, on any text tag.
 * A keyboard key or shortcut is `KeyboardKey`, not a `txtAs` tag.
 *
 * @example <TextSection txtAs="small" txtSize="xs" txtColor="muted">Updated 2 min ago</TextSection>
 */
function TextSection<C extends TextSectionElementType = 'span'>({
  txtAs,

  children,
  className,

  ...props
}: TextSectionProps<C>): React.ReactElement {
  const [classNames, restProps, style] = splitStyleProps(
    [TEXT_BASE__CLASS_NAME_CONFIG],
    props,
  );

  return React.createElement(
    txtAs || 'span',
    { className: cnx(className, classNames), style, ...restProps },
    children,
  );
}

export { TextSection };
export type { TextSectionElementType, TextSectionProps };
