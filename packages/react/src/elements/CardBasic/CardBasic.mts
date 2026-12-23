import type { CardStyleProps } from '@mainset/ui-core';
import {
  CARD__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import type { SurfaceElementType, SurfaceProps } from '../Surface/index.mjs';
import { Surface } from '../Surface/index.mjs';

const { baseClass: CARD } = CARD__CLASS_NAME_CONFIG;

// `srfAs="li"` for a card in a list, `srfAs="nav"`, `srfAs="article"`…
type CardBasicProps<C extends SurfaceElementType = 'div'> = SurfaceProps<C> &
  CardStyleProps & {
    /**
     * The whole card is a link: put one `<Link lnkIsStretched>` inside (its title, usually). The
     * card is also a hover group, so `hvrEffect` on it or inside it (an arrow) plays on hover.
     */
    crdIsInteractive?: boolean | undefined;
  };

/**
 * A card (`ms-card`): surface background, a subtle hairline, card radius and padding, out of the
 * box. `crdIsFlush` drops the padding for a table, an accordion or rows that reach the edges.
 * A tone and a variant (`srfTheme`, `srfVariant`) paint a toned card instead; `srfHover="border"`
 * turns the hairline to the tone on hover.
 *
 * A flush card can have parts: `CardBasic.Body` has the padding, `CardBasic.Footer` is a strip along
 * the bottom edge, for the buttons of a form or a note.
 */
function CardBasic<C extends SurfaceElementType = 'div'>({
  crdIsInteractive,

  children,
  className,

  ...props
}: CardBasicProps<C>) {
  const [cardClassNames, surfaceProps] = extractClassNamesFromProps(
    [CARD__CLASS_NAME_CONFIG],
    props,
  );

  return React.createElement(
    Surface,
    {
      className: cnx(
        className,
        cardClassNames,
        crdIsInteractive && 'ms-link-area',
      ),
      hvrIsGroup: crdIsInteractive || undefined,
      ...surfaceProps,
    },
    children,
  );
}

type CardPartProps = React.ComponentPropsWithRef<'div'>;

function CardBody({ className, ...props }: CardPartProps) {
  return React.createElement('div', {
    className: cnx(className, `${CARD}__body`),
    ...props,
  });
}

function CardFooter({ className, ...props }: CardPartProps) {
  return React.createElement('div', {
    className: cnx(className, `${CARD}__footer`),
    ...props,
  });
}

CardBasic.Body = CardBody;
CardBasic.Footer = CardFooter;

export { CardBasic };
export type { CardBasicProps, CardPartProps };
