import type { ScrollAreaStyleProps, SpacingStyleProps } from '@mainset/ui-core';
import { SCROLL_AREA__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import type { BlockElementType, PolymorphicProps } from '../utils/index.mjs';
import { splitStyleProps } from '../utils/index.mjs';

type ScrollAreaProps<C extends BlockElementType = 'div'> = PolymorphicProps<
  'scrAs',
  C,
  ScrollAreaStyleProps & Partial<SpacingStyleProps>
>;

/**
 * A box that scrolls what doesn't fit in it, instead of the page: a column of an app, a long list
 * in a panel. It needs a limit from around it: a `maxBlockSize`, or a flex / grid parent with a
 * height, where every box in between has `min-block-size: 0`.
 * With nothing focusable inside, give it `tabIndex={0}`, a `role="region"` and a name, so a
 * keyboard scrolls it too.
 *
 * @example
 * <ScrollArea scrAs="main" scrAxis={{ base: 'none', lg: 'block' }} scrScrollbar="hover">…</ScrollArea>
 */
function ScrollArea<C extends BlockElementType = 'div'>({
  scrAs,

  children,
  className,

  ...props
}: ScrollAreaProps<C>): React.ReactElement {
  const [classNames, restProps, style] = splitStyleProps(
    [SCROLL_AREA__CLASS_NAME_CONFIG],
    props,
  );

  return React.createElement(
    scrAs || 'div',
    { className: cnx(className, classNames), style, ...restProps },
    children,
  );
}

export { ScrollArea };
export type { ScrollAreaProps };
