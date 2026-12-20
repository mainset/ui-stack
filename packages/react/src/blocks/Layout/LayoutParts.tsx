'use client';

import type { BlockLayoutHeaderStyleProps } from '@mainset/ui-core';
import {
  BLOCK_LAYOUT_HEADER__CLASS_NAME_CONFIG,
  BLOCK_LAYOUT__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import type { ButtonProps } from '../../components/stateless/Button/index.mjs';
import { Button } from '../../components/stateless/Button/index.mjs';
import type { LayoutPanelName } from '../../containers/MainSetContext/main-set.types.mjs';
import { mergeRefs } from '../../elements/utils/index.mjs';
import { useLayoutContext } from './LayoutContext.mjs';
import { useLayout } from './useLayout.mjs';

const { baseClass: LAYOUT } = BLOCK_LAYOUT__CLASS_NAME_CONFIG;

// How far the page scrolls before a `hidden-on-scroll` header turns (no flicker on small moves)
const HEADER__SCROLL_TOLERANCE_PX = 6;

// ----- Header -----

type LayoutHeaderProps = React.ComponentPropsWithRef<'header'> &
  BlockLayoutHeaderStyleProps & {
    /** @default 'header' (the page's banner); 'div' in a nested layout */
    blLayAs?: 'header' | 'div' | undefined;
  };

/**
 * The bar on top: one row, `--ms-block-layout-header-height` tall. Write it first in the layout.
 * `blLayPosition`: `sticky` (default) stays on top, `fixed` lets the page run under it, `static`
 * scrolls away. `blLayVariant` is its look, `blLayScrolledVariant` its look once the page has
 * scrolled (`data-scrolled`); `blLayIsHiddenOnScroll` slides it away while the page scrolls down.
 * A sticky / fixed header keeps in-page anchors below it (`--ms-scroll-offset`), unless the app
 * sets that itself.
 *
 * @example
 * <Layout.Header blLayVariant="transparent" blLayScrolledVariant="frosted">
 *   <Layout.Toggle />
 *   <Logo />
 * </Layout.Header>
 */
function LayoutHeader({
  blLayAs,
  blLayPosition = 'sticky',

  ref,
  className,
  ...props
}: LayoutHeaderProps) {
  const { isNested } = useLayoutContext('Header');
  const headerRef = React.useRef<HTMLElement | null>(null);
  const setHeaderRef = React.useMemo(() => mergeRefs(headerRef, ref), [ref]);

  const [classNames, restProps] = extractClassNamesFromProps(
    [BLOCK_LAYOUT_HEADER__CLASS_NAME_CONFIG],
    { ...props, blLayPosition },
  );

  const { blLayScrolledVariant, blLayIsHiddenOnScroll } = props;
  const isWatchingScroll =
    Boolean(blLayScrolledVariant) || Boolean(blLayIsHiddenOnScroll);

  // `data-scrolled` / `data-hidden` straight on the element: a scroll never re-renders the app
  React.useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header || !isWatchingScroll) return;

    let lastY = window.scrollY;
    let frameId = 0;

    const update = () => {
      frameId = 0;
      const y = Math.max(0, window.scrollY);
      header.toggleAttribute('data-scrolled', y > 0);

      if (!blLayIsHiddenOnScroll) return;

      // NOTE: always shown near the top; elsewhere it follows the direction of the scroll
      if (y <= header.offsetHeight) {
        header.removeAttribute('data-hidden');
        lastY = y;
      } else if (Math.abs(y - lastY) >= HEADER__SCROLL_TOLERANCE_PX) {
        header.toggleAttribute('data-hidden', y > lastY);
        lastY = y;
      }
    };

    const handleScroll = () => {
      frameId ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScroll);
      header.removeAttribute('data-scrolled');
      header.removeAttribute('data-hidden');
    };
  }, [isWatchingScroll, blLayIsHiddenOnScroll]);

  // In-page anchors land below a header that stays on top — unless the app sets the offset itself
  React.useLayoutEffect(() => {
    if (isNested || blLayPosition === 'static') return;

    const root = document.documentElement;
    const offset = getComputedStyle(root)
      .getPropertyValue('--ms-scroll-offset')
      .trim();
    if (offset && offset !== '0' && offset !== '0px') return;

    root.style.setProperty(
      '--ms-scroll-offset',
      'var(--ms-block-layout-header-height)',
    );

    return () => {
      root.style.removeProperty('--ms-scroll-offset');
    };
  }, [isNested, blLayPosition]);

  return React.createElement(blLayAs ?? (isNested ? 'div' : 'header'), {
    className: cnx(className, classNames),
    ...restProps,
    ref: setHeaderRef,
  });
}

// ----- Content -----

type LayoutContentProps = Omit<React.ComponentPropsWithRef<'main'>, 'id'> & {
  /** @default 'main' (the page's main content); 'div' in a nested layout */
  blLayAs?: 'main' | 'div' | 'section' | 'article' | undefined;
};

/**
 * The page itself, between the panels; the skip link moves the keyboard here. A `Layout.Footer`
 * as its last child sits at its end.
 */
function LayoutContent({ blLayAs, className, ...props }: LayoutContentProps) {
  const { isNested, domIds } = useLayoutContext('Content');

  return React.createElement(blLayAs ?? (isNested ? 'div' : 'main'), {
    id: domIds.content,
    className: cnx(className, `${LAYOUT}__content`),
    ...props,
  });
}

// ----- Footer -----

type LayoutFooterProps = React.ComponentPropsWithRef<'footer'> & {
  /** @default 'footer' */
  blLayAs?: 'footer' | 'div' | undefined;
};

/**
 * The bottom of the page: the content's last child (beside the panels), or the layout's (a row
 * of its own, as wide as the layout).
 */
function LayoutFooter({
  blLayAs = 'footer',
  className,
  ...props
}: LayoutFooterProps) {
  return React.createElement(blLayAs, {
    className: cnx(className, `${LAYOUT}__footer`),
    ...props,
  });
}

// ----- Toggle -----

const TOGGLE__ELEMENT_NAME: Record<LayoutPanelName, string> = {
  navBar: 'navbar',
  aside: 'aside',
};

const TOGGLE__DEFAULT_LABEL: Record<LayoutPanelName, string> = {
  navBar: 'Toggle navigation',
  aside: 'Toggle sidebar',
};

// NOTE: 16 × 16, stroked in the current color, like `CloseButton`'s
const TOGGLE__ICON: Record<LayoutPanelName, React.ReactNode> = {
  navBar: <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />,
  aside: (
    <>
      <rect x="2" y="2.75" width="12" height="10.5" rx="1.5" />
      <path d="M10 2.75v10.5" />
    </>
  ),
};

type LayoutToggleProps = Omit<ButtonProps<'button'>, 'btnAs'> & {
  /** The panel it shows and hides @default 'navBar' */
  blLayPanel?: LayoutPanelName | undefined;
};

/**
 * An icon button that shows and hides a panel in its current mode: opens an `overlay` panel,
 * collapses a `push` one (hidden where the panel can't collapse). Render it with its panel.
 * `children` replace the icon.
 *
 * @example
 * <Layout.Header>
 *   <Layout.Toggle />
 * </Layout.Header>
 */
function LayoutToggle({
  blLayPanel = 'navBar',

  className,
  onClick,
  children,
  ...props
}: LayoutToggleProps) {
  const { domIds } = useLayoutContext('Toggle');
  const panel = useLayout()[blLayPanel];

  return (
    <Button
      btnIsIcon
      srfVariant="ghost"
      aria-label={TOGGLE__DEFAULT_LABEL[blLayPanel]}
      // NOTE: unknown until the panel has measured its mode (after hydration)
      aria-expanded={panel.mode ? panel.isExpanded : undefined}
      aria-controls={domIds[blLayPanel]}
      className={cnx(
        className,
        `${LAYOUT}__toggle`,
        `${LAYOUT}__toggle--${TOGGLE__ELEMENT_NAME[blLayPanel]}`,
      )}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) panel.toggle();
      }}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {TOGGLE__ICON[blLayPanel]}
        </svg>
      )}
    </Button>
  );
}

// ----- Label -----

type LayoutLabelProps = React.ComponentPropsWithRef<'span'>;

/**
 * Text in a panel that a `rail` hides (still announced): the label beside an item's icon.
 *
 * @example <NavList.Link href="/apps"><AppsIcon /><Layout.Label>Apps</Layout.Label></NavList.Link>
 */
function LayoutLabel({ className, ...props }: LayoutLabelProps) {
  return <span className={cnx(className, `${LAYOUT}__label`)} {...props} />;
}

export { LayoutContent, LayoutFooter, LayoutHeader, LayoutLabel, LayoutToggle };
export type {
  LayoutContentProps,
  LayoutFooterProps,
  LayoutHeaderProps,
  LayoutLabelProps,
  LayoutToggleProps,
};
