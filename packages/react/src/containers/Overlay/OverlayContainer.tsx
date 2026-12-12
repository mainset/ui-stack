'use client';

import React from 'react';
import ReactDOMClient from 'react-dom';

import { OVERLAY_CONTAINER_ID } from '../../components/stateful/Overlay/OverlayContent.js';
import {
  useGlobalBodyScrollLock,
  useGlobalEscapeOverlay,
} from '../../components/stateful/Overlay/overlay-hooks/index.mjs';
import { Backdrop } from '../../elements/Backdrop/index.mjs';
import { useIsClient } from '../../hooks/useIsClient.mjs';
// NOTE: avoid loop dependency as MainSetProvider uses OverlayContainer
import {
  useMainSetState,
  useMainSetStore,
} from '../MainSetContext/MainSetContext.mjs';

/** Rendered once by `MainSetProvider`: the backdrop, Escape and the page scroll lock */
const OverlayContainer = () => {
  const store = useMainSetStore();
  const isClient = useIsClient();
  const isAnyOverlayOpen = useMainSetState(
    (state) => state.ui.overlay.stackIds.length > 0,
  );
  const { dismissTop } = store.overlay;

  useGlobalEscapeOverlay(isAnyOverlayOpen, dismissTop);
  useGlobalBodyScrollLock(isAnyOverlayOpen);

  if (!isClient) return null;

  return ReactDOMClient.createPortal(
    <div id={OVERLAY_CONTAINER_ID}>
      <Backdrop
        bgColor="base"
        bckIsVisible={isAnyOverlayOpen}
        bckOnClick={() => dismissTop('backdrop')}
      />
    </div>,
    document.body,
  );
};

export { OverlayContainer };
