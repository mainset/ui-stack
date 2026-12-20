import type { SessionStore } from '../Session/session.types.mjs';
import type { ToastEntry, ToastOptions } from '../Toast/toast.types.mjs';
import type {
  LayoutPanelName,
  LayoutPanelState,
  LayoutState,
  MainSetCustomState,
  MainSetCustomUiState,
  MainSetInitialState,
  MainSetInitialStateOption,
  MainSetState,
  MainSetTheme,
  MainSetUiState,
  MainSetUser,
} from './main-set.types.mjs';

/** A new value, or a function of the current one (as React's `setState` takes) */
type SetStateAction<T> = T | ((current: T) => T);

/** How an open overlay is dismissed by the provider (Escape, a backdrop click) */
interface OverlayRegistration {
  onDismiss: () => void;
  /** `false` for alert dialogs: a click on the backdrop doesn't close them */
  isBackdropDismissable: boolean;
}

interface MainSetOverlayActions {
  open(id: string): void;
  close(id: string): void;
  toggle(id: string): void;
  /**
   * Used by an overlay while it's open: puts it on top of the stack, where Escape and a backdrop
   * click reach it; returns the cleanup
   */
  register(id: string, registration: OverlayRegistration): () => void;
  /** Dismisses the top-most overlay, as Escape / a backdrop click do */
  dismissTop(reason: 'escape' | 'backdrop'): void;
}

interface MainSetToastActions {
  /** Shows a toast (or shows one again, by its `tstId`); returns its id */
  show(options: ToastOptions): string;
  /** Closes it: it plays its exit animation, then the toast region removes it */
  dismiss(id: string): void;
  /** Takes a dismissed toast out, once its exit animation has played */
  remove(id: string): void;
}

interface MainSetLayoutActions {
  /** Adds a layout with its starting state, unless it's in the state already */
  init(layoutId: string, layout: LayoutState): void;
  /** Changes a panel of a layout; a layout not in the state yet starts from {fallback} */
  setPanel(
    layoutId: string,
    panel: LayoutPanelName,
    patch: Partial<LayoutPanelState>,
    fallback?: LayoutState,
  ): void;
  /** Forgets a layout: one whose id won't come back (a generated one) */
  remove(layoutId: string): void;
}

interface MainSetCustomActions<TState> {
  /** Sets one key of the app's own state, like React's `setState` */
  set<TKey extends keyof TState>(
    key: TKey,
    next: SetStateAction<TState[TKey]>,
  ): void;
}

/**
 * The state of a `MainSetProvider` and what changes it. React reads it through the hooks
 * (`useMainSetState`…); anything else can use it directly, e.g. a toast from an API client.
 */
interface MainSetStore {
  getState(): MainSetState;
  /** Replaces the state with what {update} returns; returning the same object changes nothing */
  setState(update: (state: MainSetState) => MainSetState): void;
  /** Called after every change; returns the unsubscribe */
  subscribe(listener: () => void): () => void;
  /** The session mirrored into `state.auth`, `null` without one */
  readonly session: SessionStore<MainSetUser> | null;
  /**
   * Starts mirroring the session into `state.auth` — the session starts loading — and returns
   * the stop. `MainSetProvider` calls it once mounted
   */
  connect(): () => void;
  readonly overlay: MainSetOverlayActions;
  readonly toast: MainSetToastActions;
  readonly layout: MainSetLayoutActions;
  readonly theme: { set(next: SetStateAction<MainSetTheme>): void };
  /** `state.custom`, the app's own */
  readonly custom: MainSetCustomActions<MainSetCustomState>;
  /** `state.ui.custom`, the app's own */
  readonly customUi: MainSetCustomActions<MainSetCustomUiState>;
}

type CreateMainSetStoreOptions = MainSetInitialStateOption & {
  /** Who is signed in: `createSession()` of `@mainset/web/session`, or any store of its shape */
  session?: SessionStore<MainSetUser> | undefined;
  /** The runtime theme to start with (`createTheme()` options) */
  theme?: MainSetTheme | undefined;
};

const TOAST__MAX_VISIBLE = 5;

const ANONYMOUS = { status: 'anonymous' } as const;

// NOTE: functions, not generic arrows — the build reads `<T>(` as JSX
function resolve<T>(next: SetStateAction<T>, current: T): T {
  return typeof next === 'function'
    ? (next as (current: T) => T)(current)
    : next;
}

// A copy of {record} without {key}
function withoutKey<T>(
  record: Record<string, T>,
  key: string,
): Record<string, T> {
  const copy = { ...record };
  delete copy[key];

  return copy;
}

function withUi<TKey extends keyof MainSetUiState>(
  state: MainSetState,
  key: TKey,
  value: MainSetUiState[TKey],
): MainSetState {
  return state.ui[key] === value
    ? state
    : { ...state, ui: { ...state.ui, [key]: value } };
}

/**
 * Makes the store a `MainSetProvider` keeps. The provider makes its own; make one yourself to
 * reach it outside React too, and give it to the provider (`<MainSetProvider store={store}>`).
 * NOTE: on a server, one store per request — never one per module.
 *
 * @example
 * const store = createMainSetStore({ session, initialState: { custom: { cart: [] } } });
 * api.onError((error) => store.toast.show({ tstTitle: error.message, srfTheme: 'error' }));
 */
function createMainSetStore(
  ...[options = {} as CreateMainSetStoreOptions]: Record<
    never,
    never
  > extends CreateMainSetStoreOptions
    ? [options?: CreateMainSetStoreOptions]
    : [options: CreateMainSetStoreOptions]
): MainSetStore {
  const { session = null, theme } = options;
  // NOTE: the registered types decide whether it's required; read it loosely here
  const initialState = (options as { initialState?: MainSetInitialState })
    .initialState as
    | { custom?: MainSetCustomState; ui?: { custom?: MainSetCustomUiState } }
    | undefined;

  let state: MainSetState = {
    auth: session ? session.getState() : ANONYMOUS,
    ui: {
      theme,
      overlay: { byId: {}, stackIds: [] },
      toast: { byId: {}, ids: [], announcement: null },
      layout: { byId: {} },
      custom: initialState?.ui?.custom ?? ({} as MainSetCustomUiState),
    },
    custom: initialState?.custom ?? ({} as MainSetCustomState),
  };

  const listeners = new Set<() => void>();
  // NOTE: outside the state: functions, read when dismissing, never rendered
  const overlayRegistrations = new Map<string, OverlayRegistration>();
  let toastCount = 0;

  const getState = () => state;

  const setState = (update: (state: MainSetState) => MainSetState) => {
    const next = update(state);
    if (next === state) return;

    state = next;
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  };

  // ----- Overlays -----
  const setOverlayOpen = (id: string, next: SetStateAction<boolean>) =>
    setState((current) => {
      const { overlay } = current.ui;
      const wasOpen = overlay.byId[id]?.isOpen ?? false;
      const willBeOpen = resolve(next, wasOpen);
      if (wasOpen === willBeOpen) return current;

      // NOTE: a closed overlay leaves `byId`, so it doesn't grow with every dialog ever opened
      const byId = withoutKey(overlay.byId, id);

      return withUi(current, 'overlay', {
        ...overlay,
        byId: willBeOpen ? { ...byId, [id]: { isOpen: true } } : byId,
      });
    });

  const setOverlayStackIds = (update: (stackIds: string[]) => string[]) =>
    setState((current) => {
      const { overlay } = current.ui;
      const stackIds = update(overlay.stackIds);

      return stackIds === overlay.stackIds
        ? current
        : withUi(current, 'overlay', { ...overlay, stackIds });
    });

  const overlay: MainSetOverlayActions = {
    open: (id) => setOverlayOpen(id, true),
    close: (id) => setOverlayOpen(id, false),
    toggle: (id) => setOverlayOpen(id, (isOpen) => !isOpen),
    register(id, registration) {
      overlayRegistrations.set(id, registration);
      setOverlayStackIds((stackIds) => [
        ...stackIds.filter((stackId) => stackId !== id),
        id,
      ]);

      return () => {
        // NOTE: only its own registration, a remount may have replaced it already
        if (overlayRegistrations.get(id) === registration) {
          overlayRegistrations.delete(id);
        }

        setOverlayStackIds((stackIds) =>
          stackIds.includes(id)
            ? stackIds.filter((stackId) => stackId !== id)
            : stackIds,
        );
      };
    },
    dismissTop(reason) {
      const { stackIds } = state.ui.overlay;
      // NOTE: not `.at(-1)`, Safari 15.4+
      const topId = stackIds[stackIds.length - 1];
      const registration =
        topId === undefined ? undefined : overlayRegistrations.get(topId);

      if (!registration) return;
      if (reason === 'backdrop' && !registration.isBackdropDismissable) return;

      registration.onDismiss();
    },
  };

  // ----- Toasts -----
  const toast: MainSetToastActions = {
    show(options) {
      toastCount += 1;
      const tstId = options.tstId ?? `ms-toast-${toastCount}`;
      const key = toastCount;

      setState((current) => {
        const { byId, ids } = current.ui.toast;
        const existing = byId[tstId];
        const entry: ToastEntry = {
          ...options,
          tstId,
          isClosing: false,
          version: (existing?.version ?? 0) + 1,
        };
        const nextById = { ...byId, [tstId]: entry };
        const nextIds = existing ? ids : [...ids, tstId];

        // Older toasts beyond the visible maximum close
        if (!existing) {
          // NOTE: in `ids` order, oldest first (object keys aren't ordered for numeric ids)
          const openEntries = nextIds.flatMap((id) => {
            const open = nextById[id];
            return open && !open.isClosing ? [open] : [];
          });
          for (const open of openEntries.slice(
            0,
            Math.max(0, openEntries.length - TOAST__MAX_VISIBLE),
          )) {
            nextById[open.tstId] = { ...open, isClosing: true };
          }
        }

        return withUi(current, 'toast', {
          byId: nextById,
          ids: nextIds,
          announcement: { options, key },
        });
      });

      return tstId;
    },
    dismiss(id) {
      setState((current) => {
        const { toast: toastState } = current.ui;
        const entry = toastState.byId[id];
        if (!entry || entry.isClosing) return current;

        return withUi(current, 'toast', {
          ...toastState,
          byId: { ...toastState.byId, [id]: { ...entry, isClosing: true } },
        });
      });
    },
    remove(id) {
      setState((current) => {
        const { toast: toastState } = current.ui;
        if (!toastState.byId[id]) return current;

        return withUi(current, 'toast', {
          ...toastState,
          byId: withoutKey(toastState.byId, id),
          ids: toastState.ids.filter((toastId) => toastId !== id),
        });
      });
    },
  };

  // ----- Layouts -----
  const layout: MainSetLayoutActions = {
    init(layoutId, layoutState) {
      setState((current) => {
        const { layout: layoutsState } = current.ui;
        if (layoutsState.byId[layoutId]) return current;

        return withUi(current, 'layout', {
          byId: { ...layoutsState.byId, [layoutId]: layoutState },
        });
      });
    },
    setPanel(layoutId, panel, patch, fallback) {
      setState((current) => {
        const { layout: layoutsState } = current.ui;
        const layoutState = layoutsState.byId[layoutId] ?? fallback;
        if (!layoutState) return current;

        const panelState = layoutState[panel];
        const isUnchanged = (
          Object.keys(patch) as (keyof LayoutPanelState)[]
        ).every((key) => Object.is(panelState[key], patch[key]));
        if (isUnchanged && layoutsState.byId[layoutId]) return current;

        return withUi(current, 'layout', {
          byId: {
            ...layoutsState.byId,
            [layoutId]: {
              ...layoutState,
              [panel]: { ...panelState, ...patch },
            },
          },
        });
      });
    },
    remove(layoutId) {
      setState((current) => {
        const { layout: layoutsState } = current.ui;
        if (!layoutsState.byId[layoutId]) return current;

        return withUi(current, 'layout', {
          byId: withoutKey(layoutsState.byId, layoutId),
        });
      });
    },
  };

  // ----- The app's own state -----
  const custom: MainSetCustomActions<MainSetCustomState> = {
    set(key, next) {
      setState((current) => {
        const value = resolve(next, current.custom[key]);
        if (Object.is(value, current.custom[key])) return current;

        return { ...current, custom: { ...current.custom, [key]: value } };
      });
    },
  };

  const customUi: MainSetCustomActions<MainSetCustomUiState> = {
    set(key, next) {
      setState((current) => {
        const value = resolve(next, current.ui.custom[key]);
        if (Object.is(value, current.ui.custom[key])) return current;

        return withUi(current, 'custom', {
          ...current.ui.custom,
          [key]: value,
        });
      });
    },
  };

  return {
    getState,
    setState,
    subscribe,
    session,
    connect() {
      if (!session) return () => undefined;

      const sync = () =>
        setState((current) => {
          const auth = session.getState();
          return current.auth === auth ? current : { ...current, auth };
        });

      // NOTE: the first subscriber starts the session's load
      const unsubscribe = session.subscribe(sync);
      sync();

      return unsubscribe;
    },
    overlay,
    toast,
    layout,
    theme: {
      set: (next) =>
        setState((current) =>
          withUi(current, 'theme', resolve(next, current.ui.theme)),
        ),
    },
    custom,
    customUi,
  };
}

export { createMainSetStore };
export type {
  CreateMainSetStoreOptions,
  MainSetCustomActions,
  MainSetLayoutActions,
  MainSetOverlayActions,
  MainSetStore,
  MainSetToastActions,
  OverlayRegistration,
  SetStateAction,
};
