'use client';

import React from 'react';

import type {
  LayoutPanelName,
  LayoutState,
} from '../../containers/MainSetContext/main-set.types.mjs';

/** The default `blLayId`: the outermost layout's, so `useLayout()` reaches it from anywhere */
const LAYOUT__MAIN_ID = 'main';

/** Before a layout is in the state (on the server, in the first render): what it starts as */
const LAYOUT__INITIAL_STATE: LayoutState = {
  navBar: { isCollapsed: false, isOpen: false, mode: null },
  aside: { isCollapsed: false, isOpen: false, mode: null },
};

interface LayoutContextValue {
  /** Its key in the MainSet state, `state.ui.layout.byId[layoutId]` */
  layoutId: string;
  isNested: boolean;
  /** Its starting state, until the store has it */
  initialState: LayoutState;
  /** DOM ids: the skip link and the toggles point at them */
  domIds: Record<LayoutPanelName | 'content', string>;
  /** Changes with the panels' modes (`blLay*Mode`): the panels measure theirs again */
  modesKey: string;
}

const LayoutContext = React.createContext<LayoutContextValue | null>(null);

function useLayoutContext(partName: string): LayoutContextValue {
  const context = React.useContext(LayoutContext);

  if (!context) {
    throw new Error(`<Layout.${partName}> outside of a <Layout>`);
  }

  return context;
}

export {
  LAYOUT__INITIAL_STATE,
  LAYOUT__MAIN_ID,
  LayoutContext,
  useLayoutContext,
};
export type { LayoutContextValue };
