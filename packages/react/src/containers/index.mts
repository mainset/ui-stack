/*!
 * @license @mainset/react/containers
 * Copyright (c) 2019-present Yevhen Uzhva (mainset).
 *
 * This source code is licensed under the CC-BY-NC-4.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

// The provider system, mounted once at the root: `MainSetProvider` and the state it keeps —
// who is signed in (`auth`), the UI the library manages (`ui`: theme, overlays, toasts, layouts)
// and the app's own (`custom`, `ui.custom`) — with the hooks that read and change it.

export {
  createMainSetStore,
  MainSetProvider,
  shallowEqual,
  useCustomState,
  useCustomUiState,
  useMainSetState,
  useMainSetStore,
  useOverlay,
  useTheme,
} from './MainSetContext/index.mjs';
export type {
  CreateMainSetStoreOptions,
  LayoutPanelMode,
  LayoutPanelName,
  LayoutPanelState,
  LayoutState,
  MainSetCustomActions,
  MainSetCustomState,
  MainSetCustomUiState,
  MainSetInitialState,
  MainSetLayoutActions,
  MainSetLayoutState,
  MainSetOverlayActions,
  MainSetOverlayState,
  MainSetProviderProps,
  MainSetRegister,
  MainSetState,
  MainSetStore,
  MainSetTheme,
  MainSetToastActions,
  MainSetToastState,
  MainSetUiState,
  MainSetUser,
  OverlayRegistration,
  OverlayState,
  SetStateAction,
  UseThemeValue,
} from './MainSetContext/index.mjs';
export { useToast } from './Toast/index.mjs';
export type {
  ToastEntry,
  ToastOptions,
  UseToastValue,
} from './Toast/index.mjs';
export { useSession, useSessionUser } from './Session/index.mjs';
export type {
  SessionState,
  SessionStore,
  SignedOutReason,
  UseSessionValue,
} from './Session/index.mjs';
