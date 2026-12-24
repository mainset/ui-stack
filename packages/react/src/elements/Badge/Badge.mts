import type { BadgeStyleProps } from '@mainset/ui-core';
import {
  BADGE__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import type { SurfaceElementType, SurfaceProps } from '../Surface/index.mjs';
import { Surface } from '../Surface/index.mjs';

type BadgeProps<C extends SurfaceElementType = 'span'> = SurfaceProps<C> &
  BadgeStyleProps;

/**
 * A short label: a status, a count, "New". Neutral by default; `srfTheme` + `srfVariant` paint it
 * in a tone. `bdgSize="sm"` is the one for a table or a heading.
 *
 * @example <Badge srfTheme="success" srfVariant="soft" bdgSize="sm">Live</Badge>
 */
function Badge<C extends SurfaceElementType = 'span'>({
  className,
  ...props
}: BadgeProps<C>): React.ReactElement {
  const [classNames, surfaceProps] = extractClassNamesFromProps(
    [BADGE__CLASS_NAME_CONFIG],
    props,
  );

  return React.createElement(Surface, {
    srfAs: 'span',
    className: cnx(className, classNames),
    ...surfaceProps,
  });
}

export { Badge };
export type { BadgeProps };
