'use client';

import React from 'react';

import {
  useMainSetState,
  useMainSetStore,
} from '../../containers/MainSetContext/MainSetContext.mjs';
import type { MainSetStore } from '../../containers/MainSetContext/main-set-store.mjs';
import type {
  LayoutPanelMode,
  LayoutPanelName,
  LayoutState,
} from '../../containers/MainSetContext/main-set.types.mjs';
import {
  LAYOUT__INITIAL_STATE,
  LAYOUT__MAIN_ID,
  LayoutContext,
} from './LayoutContext.mjs';

interface LayoutPanelApi {
  /** How it shows at the current width; `null` until measured, or with no such panel rendered */
  mode: LayoutPanelMode | null;
  /** `push`: narrowed to nothing or a rail */
  isCollapsed: boolean;
  /** `overlay`: slid in over the content */
  isOpen: boolean;
  /** Showing in full in its current mode: open (`overlay`) or not collapsed (`push`) */
  isExpanded: boolean;
  /** Shows it in full in its current mode */
  open: () => void;
  /** Hides it in its current mode: closes an `overlay`, collapses a `push` panel */
  close: () => void;
  toggle: () => void;
  setIsCollapsed: (isCollapsed: boolean) => void;
  setIsOpen: (isOpen: boolean) => void;
}

type UseLayoutValue = { id: string } & Record<LayoutPanelName, LayoutPanelApi>;

function createPanelApi(
  store: MainSetStore,
  layoutId: string,
  panel: LayoutPanelName,
  layout: LayoutState,
): LayoutPanelApi {
  const { mode, isCollapsed, isOpen } = layout[panel];
  const isOverlay = mode === 'overlay';
  const isExpanded = isOverlay ? isOpen : !isCollapsed;

  const setIsOpen = (next: boolean) =>
    store.layout.setPanel(layoutId, panel, { isOpen: next }, layout);
  const setIsCollapsed = (next: boolean) =>
    store.layout.setPanel(layoutId, panel, { isCollapsed: next }, layout);
  const setIsExpanded = (next: boolean) =>
    isOverlay ? setIsOpen(next) : setIsCollapsed(!next);

  return {
    mode,
    isCollapsed,
    isOpen,
    isExpanded,
    open: () => setIsExpanded(true),
    close: () => setIsExpanded(false),
    toggle: () => setIsExpanded(!isExpanded),
    setIsCollapsed,
    setIsOpen,
  };
}

/**
 * The state of a `Layout`'s panels and what changes it: of the closest one, else of {layoutId}
 * (`'main'`, the outermost one's, by default) — so a button anywhere on the page reaches it.
 *
 * @example
 * const { navBar } = useLayout();
 * <Button onClick={navBar.toggle} aria-expanded={navBar.isExpanded}>Menu</Button>
 */
function useLayout(layoutId?: string): UseLayoutValue {
  const store = useMainSetStore();
  const context = React.useContext(LayoutContext);
  const id = layoutId ?? context?.layoutId ?? LAYOUT__MAIN_ID;
  const initialState =
    context && context.layoutId === id
      ? context.initialState
      : LAYOUT__INITIAL_STATE;

  const layout =
    useMainSetState((state) => state.ui.layout.byId[id]) ?? initialState;

  return React.useMemo(
    () => ({
      id,
      navBar: createPanelApi(store, id, 'navBar', layout),
      aside: createPanelApi(store, id, 'aside', layout),
    }),
    [store, id, layout],
  );
}

export { useLayout };
export type { LayoutPanelApi, UseLayoutValue };
