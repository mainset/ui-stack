'use client';

import {
  BACKDROP__CLASS_NAME_CONFIG,
  composeClassNames,
} from '@mainset/ui-core';
import React from 'react';
import ReactDOMClient from 'react-dom';

import {
  useGlobalBodyScrollLock,
  useGlobalEscapeOverlay,
} from '../../components/stateful/Overlay/overlay-hooks/index.mjs';
import { OVERLAY_CONTAINER_ID } from '../../components/stateful/Overlay/overlay.constants.mjs';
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
      <div
        className={composeClassNames([BACKDROP__CLASS_NAME_CONFIG], {
          bckIsVisible: isAnyOverlayOpen,
        })}
        aria-hidden="true"
        onClick={() => dismissTop('backdrop')}
      />
    </div>,
    document.body,
  );
};

export { OverlayContainer };
