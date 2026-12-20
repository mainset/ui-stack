'use client';

import { BLOCK_LAYOUT__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import {
  useFocusReturn,
  useFocusTrap,
} from '../../components/stateful/Overlay/overlay-hooks/index.mjs';
import {
  useMainSetState,
  useMainSetStore,
} from '../../containers/MainSetContext/MainSetContext.mjs';
import type {
  LayoutPanelMode,
  LayoutPanelName,
} from '../../containers/MainSetContext/main-set.types.mjs';
import { mergeRefs } from '../../elements/utils/index.mjs';
import { useLayoutContext } from './LayoutContext.mjs';

const { baseClass: LAYOUT } = BLOCK_LAYOUT__CLASS_NAME_CONFIG;

// The CSS sets it on a panel in each mode: how scripts learn which one applies at this width
const PANEL_MODE__CSS_VAR = '--ms-block-layout-panel-mode';

const PANEL__ELEMENT_NAME: Record<LayoutPanelName, string> = {
  navBar: 'navbar',
  aside: 'aside',
};

// Its name as a dialog (`overlay`), unless it's given one
const PANEL__DEFAULT_LABEL: Record<LayoutPanelName, string> = {
  navBar: 'Navigation',
  aside: 'Sidebar',
};

const readPanelMode = (node: HTMLElement): LayoutPanelMode | null => {
  const mode = getComputedStyle(node)
    .getPropertyValue(PANEL_MODE__CSS_VAR)
    .trim();

  return mode === 'push' || mode === 'overlay' ? mode : null;
};

// A plain click on a link: it navigates here, so an `overlay` panel closes
const isNavigatingClick = (event: React.MouseEvent<HTMLElement>) => {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false;
  }

  const link = (event.target as Element).closest?.('a[href]');
  const target = link?.getAttribute('target');

  return Boolean(
    link &&
    event.currentTarget.contains(link) &&
    (!target || target === '_self'),
  );
};

type LayoutPanelProps = React.ComponentPropsWithRef<'div'> & {
  /**
   * @default 'nav' for the navbar, 'aside' for the aside: landmarks its `aria-label` names (and
   * names the dialog it is in `overlay`); 'div' when it holds a landmark of its own
   */
  blLayAs?: 'nav' | 'aside' | 'section' | 'div' | undefined;
};

/**
 * A side panel of the layout — `Layout.NavBar` or `Layout.Aside`. Its mode at the current width
 * comes from the CSS (`blLay*Mode`): `push` sits beside the content and collapses
 * (`data-collapsed`); `overlay` slides in over it (`data-open`) as a modal dialog on the
 * provider's overlay stack: the backdrop, Escape, the focus trap and the scroll lock come with
 * it, and a click on a link closes it.
 */
function LayoutPanel({
  panel,
  blLayAs = panel === 'aside' ? 'aside' : 'nav',

  ref,
  className,
  children,
  onClick,
  'aria-label': ariaLabel,
  ...props
}: LayoutPanelProps & { panel: LayoutPanelName }) {
  const store = useMainSetStore();
  const { layoutId, initialState, domIds, modesKey } = useLayoutContext(
    panel === 'navBar' ? 'NavBar' : 'Aside',
  );

  const { mode, isCollapsed, isOpen } =
    useMainSetState((state) => state.ui.layout.byId[layoutId]?.[panel]) ??
    initialState[panel];
  const isOverlayOpen = mode === 'overlay' && isOpen;

  const overlayId = `ms-block-layout:${layoutId}:${panel}`;
  const isTopOverlay = useMainSetState((state) => {
    const { stackIds } = state.ui.overlay;
    return stackIds[stackIds.length - 1] === overlayId;
  });

  const panelRef = React.useRef<HTMLElement | null>(null);
  const setPanelRef = React.useMemo(
    () => mergeRefs(panelRef, ref as React.Ref<HTMLElement>),
    [ref],
  );

  // NOTE: the starting state, read when the layout isn't in the store yet; never a dependency
  const initialStateRef = React.useRef(initialState);
  React.useLayoutEffect(() => {
    initialStateRef.current = initialState;
  });

  // Its mode at this width: measured on mount, on resize and when the modes change. Leaving
  // `overlay` closes it, so it isn't open the next time it gets there.
  React.useLayoutEffect(() => {
    const node = panelRef.current;
    if (!node) return;

    let frameId = 0;
    const measure = () => {
      frameId = 0;
      const nextMode = readPanelMode(node);

      store.layout.setPanel(
        layoutId,
        panel,
        nextMode === 'overlay'
          ? { mode: nextMode }
          : { mode: nextMode, isOpen: false },
        initialStateRef.current,
      );
    };

    const handleResize = () => {
      frameId ||= requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      // NOTE: no fallback: a removed layout stays removed
      store.layout.setPanel(layoutId, panel, { mode: null, isOpen: false });
    };
  }, [store, layoutId, panel, modesKey]);

  // Open over the content: on the overlay stack, where Escape and the backdrop close it
  React.useLayoutEffect(() => {
    if (!isOverlayOpen) return;

    return store.overlay.register(overlayId, {
      onDismiss: () =>
        store.layout.setPanel(layoutId, panel, { isOpen: false }),
      isBackdropDismissable: true,
    });
  }, [store, layoutId, panel, overlayId, isOverlayOpen]);

  useFocusTrap(panelRef, isOverlayOpen && isTopOverlay);
  useFocusReturn(isOverlayOpen);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);

    if (isOverlayOpen && isNavigatingClick(event)) {
      store.layout.setPanel(layoutId, panel, { isOpen: false });
    }
  };

  const elementName = PANEL__ELEMENT_NAME[panel];

  return React.createElement(
    blLayAs,
    {
      id: domIds[panel],
      className: cnx(
        className,
        `${LAYOUT}__panel`,
        `${LAYOUT}__${elementName}`,
      ),
      'data-collapsed': isCollapsed ? '' : undefined,
      'data-open': isOpen ? '' : undefined,
      ...(isOverlayOpen
        ? {
            role: 'dialog',
            'aria-modal': true,
            'aria-label': ariaLabel ?? PANEL__DEFAULT_LABEL[panel],
            // NOTE: lets the focus trap fall back to the panel when it has nothing focusable
            tabIndex: -1,
          }
        : // NOTE: a plain `div` can't be named (ARIA), only a landmark or the dialog
          { 'aria-label': blLayAs === 'div' ? undefined : ariaLabel }),
      ...props,
      ref: setPanelRef,
      onClick: handleClick,
    },
    <div className={`${LAYOUT}__panel-content`}>{children}</div>,
  );
}

type LayoutNavBarProps = LayoutPanelProps;
type LayoutAsideProps = LayoutPanelProps;

/**
 * The navigation panel, at the inline start: a `nav` landmark, named by its `aria-label` (also
 * the dialog's name in `overlay`). A last child with `margin-block-start: auto` sits at the bottom.
 *
 * @example
 * <Layout.NavBar aria-label="Main">
 *   <NavList>…</NavList>
 * </Layout.NavBar>
 */
function LayoutNavBar(props: LayoutNavBarProps) {
  return <LayoutPanel panel="navBar" {...props} />;
}

/** A secondary panel at the inline end: details, filters, help. Write it after the content. */
function LayoutAside(props: LayoutAsideProps) {
  return <LayoutPanel panel="aside" {...props} />;
}

export { LayoutAside, LayoutNavBar };
export type { LayoutAsideProps, LayoutNavBarProps, LayoutPanelProps };
