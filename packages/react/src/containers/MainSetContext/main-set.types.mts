import type { CreateThemeOptions } from '@mainset/ui-core/theme';

import type { SessionState } from '../Session/session.types.mjs';
import type { ToastEntry, ToastOptions } from '../Toast/toast.types.mjs';

// ---------------------------------------------------------------------------------------------
// Register: the app's own types, merged in once per app
// ---------------------------------------------------------------------------------------------

/**
 * Types the app's own parts of the MainSet state, once per app, by declaration merging. Every key
 * is optional; an app registers only what it uses.
 *
 * @example
 * // e.g. src/@types/mainset.d.ts
 * declare module '@mainset/react/containers' {
 *   interface MainSetRegister {
 *     user: ApiUser; // `state.auth`'s user: useSession(), useSessionUser(), SecureRoute
 *     custom: { cart: CartItem[] }; // `state.custom`: useCustomState('cart')
 *     customUi: { isPaletteOpen: boolean }; // `state.ui.custom`: useCustomUiState('isPaletteOpen')
 *   }
 * }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled in by apps
interface MainSetRegister {}

type Registered<TKey extends string, TFallback> =
  MainSetRegister extends Record<TKey, infer TRegistered>
    ? TRegistered
    : TFallback;

/** The signed-in user: `MainSetRegister['user']`, `unknown` until the app registers one */
type MainSetUser = Registered<'user', unknown>;

/** The app's own state, `state.custom`: `MainSetRegister['custom']` */
type MainSetCustomState = Registered<'custom', Record<string, unknown>>;

/** The app's own UI state, `state.ui.custom`: `MainSetRegister['customUi']` */
type MainSetCustomUiState = Registered<'customUi', Record<string, unknown>>;

// ---------------------------------------------------------------------------------------------
// The state tree
// ---------------------------------------------------------------------------------------------

/** The runtime theme (`createTheme()` options); `undefined` = the built-in one */
type MainSetTheme = CreateThemeOptions | undefined;

interface OverlayState {
  isOpen: boolean;
}

interface MainSetOverlayState {
  /** Overlays opened by id (`useOverlay(id)`): dialogs / drawers without their own `*IsOpen` */
  byId: Record<string, OverlayState>;
  /** Every open overlay — opened by id, controlled, or a layout's `overlay` panel — bottom → top */
  stackIds: string[];
}

interface MainSetToastState {
  /** The toasts shown, and the dismissed ones still playing their exit animation */
  byId: Record<string, ToastEntry>;
  /** Their order, oldest first */
  ids: string[];
  /** The newest toast, for the live region; `key` changes each time, so the same text is read again */
  announcement: { options: ToastOptions; key: number } | null;
}

/** A layout's panels: `navBar` at the inline start, `aside` at the inline end */
type LayoutPanelName = 'navBar' | 'aside';

/**
 * How a panel shows at the current width: `push` — in the flow, beside the content;
 * `overlay` — out of it, sliding in over the content
 */
type LayoutPanelMode = 'push' | 'overlay';

interface LayoutPanelState {
  /** `push` mode: folded away by the person (hidden, or a rail). Kept as their preference */
  isCollapsed: boolean;
  /** `overlay` mode: slid in over the content */
  isOpen: boolean;
  /**
   * The mode at the current width — the stylesheet decides it per breakpoint; `null` until it's
   * measured in the browser
   */
  mode: LayoutPanelMode | null;
}

type LayoutState = Record<LayoutPanelName, LayoutPanelState>;

interface MainSetLayoutState {
  /** Every `Layout` block by its `blLayId`: `main` for the outermost one */
  byId: Record<string, LayoutState>;
}

interface MainSetUiState {
  theme: MainSetTheme;
  overlay: MainSetOverlayState;
  toast: MainSetToastState;
  layout: MainSetLayoutState;
  /** The app's own UI state (`MainSetRegister['customUi']`) */
  custom: MainSetCustomUiState;
}

/** Everything `MainSetProvider` keeps: read it with `useMainSetState(selector)` */
interface MainSetState {
  /** Who is signed in: the provider's `session`, mirrored; `anonymous` without one */
  auth: SessionState<MainSetUser>;
  ui: MainSetUiState;
  /** The app's own state (`MainSetRegister['custom']`) */
  custom: MainSetCustomState;
}

// ---------------------------------------------------------------------------------------------
// The app's starting state
// ---------------------------------------------------------------------------------------------

// `{ [TKey]: T }`, required when `T` has a required key, optional otherwise
type StartingKey<TKey extends string, T> =
  Record<never, never> extends T ? { [K in TKey]?: T } : { [K in TKey]: T };

/**
 * The app's own state to start with — required as soon as its registered types have a required
 * key, so a `useCustomState()` never reads `undefined` where its type says otherwise
 */
type MainSetInitialState = StartingKey<'custom', MainSetCustomState> &
  StartingKey<'ui', StartingKey<'custom', MainSetCustomUiState>>;

/** `{ initialState }`, required when `MainSetInitialState` has a required key */
type MainSetInitialStateOption = StartingKey<
  'initialState',
  MainSetInitialState
>;

export type {
  LayoutPanelMode,
  LayoutPanelName,
  LayoutPanelState,
  LayoutState,
  MainSetCustomState,
  MainSetCustomUiState,
  MainSetInitialState,
  MainSetInitialStateOption,
  MainSetLayoutState,
  MainSetOverlayState,
  MainSetRegister,
  MainSetState,
  MainSetTheme,
  MainSetToastState,
  MainSetUiState,
  MainSetUser,
  OverlayState,
};
