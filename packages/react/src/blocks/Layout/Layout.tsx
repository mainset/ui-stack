'use client';

import type { BlockLayoutStyleProps } from '@mainset/ui-core';
import {
  BLOCK_LAYOUT__CLASS_NAME_CONFIG,
  cnx,
  extractClassNamesFromProps,
} from '@mainset/ui-core';
import React from 'react';

import { useMainSetStore } from '../../containers/MainSetContext/MainSetContext.mjs';
import type {
  LayoutPanelName,
  LayoutState,
} from '../../containers/MainSetContext/main-set.types.mjs';
import type { LayoutContextValue } from './LayoutContext.mjs';
import {
  LAYOUT__INITIAL_STATE,
  LAYOUT__MAIN_ID,
  LayoutContext,
} from './LayoutContext.mjs';
import { LayoutAside, LayoutNavBar } from './LayoutPanel.js';
import {
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutLabel,
  LayoutToggle,
} from './LayoutParts.js';

const { baseClass: LAYOUT } = BLOCK_LAYOUT__CLASS_NAME_CONFIG;

const LAYOUT__DEFAULT_NAVBAR_MODE: BlockLayoutStyleProps['blLayNavBarMode'] = {
  base: 'overlay',
  lg: 'push',
};
const LAYOUT__DEFAULT_ASIDE_MODE: BlockLayoutStyleProps['blLayAsideMode'] = {
  base: 'overlay',
  xl: 'push',
};

const LAYOUT__DEFAULT_SKIP_LINK_LABEL = 'Skip to content';

type LayoutProps = React.ComponentPropsWithRef<'div'> &
  BlockLayoutStyleProps & {
    /**
     * Its key in the MainSet state (`useLayout(blLayId)`): its panels keep their state while it
     * remounts, e.g. a layout per page
     * @default 'main' for the outermost layout, a generated one (dropped with it) when nested
     */
    blLayId?: string | undefined;
    /** The panels that start collapsed (`push`), e.g. from a cookie the server read */
    blLayDefaultCollapsed?: readonly LayoutPanelName[] | undefined;
    /**
     * The skip link's text — the first stop of the keyboard, to the content; `null` for none
     * @default 'Skip to content' for the outermost layout, none when nested
     */
    blLaySkipLinkLabel?: string | null | undefined;
  };

/**
 * The skeleton of a page or an app: a header on top, a navbar at the inline start, the content
 * with its footer, an aside at the inline end — each part optional, none with content of its
 * own. The window scrolls; the header and the panels stick. Write the header first.
 * The panels' state lives in the MainSet store (`useLayout()`), so a layout at the route level
 * keeps it across pages, and anything on the page can open them.
 * `blLayNavBarMode` / `blLayAsideMode` (per breakpoint): `push` beside the content, collapsing
 * as `blLay*Collapsible` says (`hide`, `rail`, `none`), or `overlay` sliding over it.
 *
 * @example
 * <Layout>
 *   <Layout.Header blLayScrolledVariant="elevated">
 *     <Layout.Toggle />
 *     <Logo />
 *   </Layout.Header>
 *   <Layout.NavBar aria-label="Main">
 *     <NavList>…</NavList>
 *   </Layout.NavBar>
 *   <Layout.Content>
 *     <Outlet />
 *     <Layout.Footer>© mainset</Layout.Footer>
 *   </Layout.Content>
 * </Layout>
 */
function LayoutRoot({
  blLayId,
  blLayDefaultCollapsed,
  blLaySkipLinkLabel,
  blLayNavBarMode = LAYOUT__DEFAULT_NAVBAR_MODE,
  blLayAsideMode = LAYOUT__DEFAULT_ASIDE_MODE,
  blLayIsNested,

  className,
  children,
  ...props
}: LayoutProps) {
  const store = useMainSetStore();
  const parent = React.useContext(LayoutContext);
  const isNested = blLayIsNested ?? parent !== null;

  const generatedId = React.useId();
  const isGeneratedId = blLayId === undefined && isNested;
  const layoutId = blLayId ?? (isNested ? generatedId : LAYOUT__MAIN_ID);
  const skipLinkLabel =
    blLaySkipLinkLabel === undefined
      ? isNested
        ? null
        : LAYOUT__DEFAULT_SKIP_LINK_LABEL
      : blLaySkipLinkLabel;

  // NOTE: by value: an inline array mustn't make a new starting state every render
  const collapsedKey = (blLayDefaultCollapsed ?? []).join();
  const modesKey = JSON.stringify([blLayNavBarMode, blLayAsideMode]);

  const context = React.useMemo<LayoutContextValue>(() => {
    const collapsed = collapsedKey.split(',');
    const initialState: LayoutState = {
      navBar: {
        ...LAYOUT__INITIAL_STATE.navBar,
        isCollapsed: collapsed.includes('navBar'),
      },
      aside: {
        ...LAYOUT__INITIAL_STATE.aside,
        isCollapsed: collapsed.includes('aside'),
      },
    };

    return {
      layoutId,
      isNested,
      initialState,
      domIds: {
        navBar: `${generatedId}navbar`,
        aside: `${generatedId}aside`,
        content: `${generatedId}content`,
      },
      modesKey,
    };
  }, [layoutId, isNested, collapsedKey, generatedId, modesKey]);

  React.useLayoutEffect(() => {
    store.layout.init(layoutId, context.initialState);
  }, [store, layoutId, context.initialState]);

  // Gone: its overlays close (they'd open again with it); a generated id's state is dropped
  React.useLayoutEffect(
    () => () => {
      if (isGeneratedId) {
        store.layout.remove(layoutId);
        return;
      }

      store.layout.setPanel(layoutId, 'navBar', { isOpen: false });
      store.layout.setPanel(layoutId, 'aside', { isOpen: false });
    },
    [store, layoutId, isGeneratedId],
  );

  const [classNames, restProps] = extractClassNamesFromProps(
    [BLOCK_LAYOUT__CLASS_NAME_CONFIG],
    {
      ...props,
      blLayNavBarMode,
      blLayAsideMode,
      blLayIsNested: isNested,
    },
  );

  // Focuses the content without a hash in the URL (a hash router reads it); focusable for now
  const handleSkipLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const content = document.getElementById(context.domIds.content);
    if (!content) return;

    event.preventDefault();
    if (!content.hasAttribute('tabindex')) {
      content.setAttribute('tabindex', '-1');
      content.addEventListener(
        'blur',
        () => content.removeAttribute('tabindex'),
        { once: true },
      );
    }

    content.focus();
  };

  return (
    <LayoutContext.Provider value={context}>
      <div className={cnx(className, classNames)} {...restProps}>
        {skipLinkLabel && (
          <a
            className={`${LAYOUT}__skip-link ms-visually-hidden-focusable`}
            href={`#${context.domIds.content}`}
            onClick={handleSkipLinkClick}
          >
            {skipLinkLabel}
          </a>
        )}
        {children}
      </div>
    </LayoutContext.Provider>
  );
}

const Layout = Object.assign(LayoutRoot, {
  Header: LayoutHeader,
  NavBar: LayoutNavBar,
  Aside: LayoutAside,
  Content: LayoutContent,
  Footer: LayoutFooter,
  Toggle: LayoutToggle,
  Label: LayoutLabel,
});

export { Layout };
export type { LayoutProps };
