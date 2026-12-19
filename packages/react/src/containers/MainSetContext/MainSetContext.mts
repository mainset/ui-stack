'use client';

import React from 'react';

import type { MainSetStore, SetStateAction } from './main-set-store.mjs';
import type {
  MainSetCustomState,
  MainSetCustomUiState,
  MainSetState,
  MainSetTheme,
} from './main-set.types.mjs';

// NOTE: the store, not its state: the provider never re-renders the app; each hook subscribes to
// the part it reads
const MainSetStoreContext = React.createContext<MainSetStore | null>(null);

/**
 * The store of the closest `MainSetProvider`: its state (`getState()`) and every action
 * (`store.toast.show()`, `store.overlay.open()`…), for event handlers and effects. Render with
 * `useMainSetState()`, which re-renders on change.
 */
function useMainSetStore(): MainSetStore {
  const store = React.useContext(MainSetStoreContext);

  if (!store) {
    throw new Error('useMainSetStore() outside of <MainSetProvider>');
  }

  return store;
}

/** Equal when both have the same own keys with `Object.is`-equal values (objects and arrays) */
function shallowEqual<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null
  ) {
    return false;
  }

  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) return false;

  return aKeys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      Object.is(a[key as keyof T], b[key as keyof T]),
  );
}

/**
 * A part of the MainSet state; re-renders only when that part changes. Select a value that keeps
 * its identity (a primitive, a branch of the state), or pass `shallowEqual` when the selector
 * builds an object.
 *
 * @example
 * const isSignedIn = useMainSetState((state) => state.auth.status === 'authenticated');
 * const { navBar } = useMainSetState((state) => state.ui.layout.byId.main) ?? {};
 * const cart = useMainSetState((state) => ({ count: state.custom.cart.length }), shallowEqual);
 */
function useMainSetState<T>(
  selector: (state: MainSetState) => T,
  isEqual: (a: T, b: T) => boolean = Object.is,
): T {
  const store = useMainSetStore();
  // The value last rendered: a new selector (an inline one, every render) keeps returning it
  // while it's equal
  const renderedRef = React.useRef<{ value: T } | null>(null);

  const getSnapshot = React.useMemo(() => {
    let memo: { state: MainSetState; value: T } | null = null;

    return () => {
      const state = store.getState();
      if (memo && memo.state === state) return memo.value;

      const selected = selector(state);
      const rendered = renderedRef.current;
      const value =
        rendered && isEqual(rendered.value, selected)
          ? rendered.value
          : selected;
      memo = { state, value };

      return value;
    };
  }, [store, selector, isEqual]);

  const value = React.useSyncExternalStore(
    store.subscribe,
    getSnapshot,
    getSnapshot,
  );

  React.useLayoutEffect(() => {
    renderedRef.current = { value };
  });

  return value;
}

type CustomStateTuple<TState, TKey extends keyof TState> = [
  TState[TKey],
  (next: SetStateAction<TState[TKey]>) => void,
];

/**
 * One key of the app's own state (`state.custom`, typed by `MainSetRegister['custom']`), shared
 * by every component that reads it: like `useState`, kept by the provider.
 *
 * @example const [cart, setCart] = useCustomState('cart');
 */
function useCustomState<TKey extends keyof MainSetCustomState>(
  key: TKey,
): CustomStateTuple<MainSetCustomState, TKey> {
  const store = useMainSetStore();
  const value = useMainSetState((state) => state.custom[key]);
  const setValue = React.useCallback(
    (next: SetStateAction<MainSetCustomState[TKey]>) =>
      store.custom.set(key, next),
    [store, key],
  );

  return [value, setValue];
}

/**
 * One key of the app's own UI state (`state.ui.custom`, typed by `MainSetRegister['customUi']`):
 * what's open, selected or shown, shared across the page.
 *
 * @example const [isPaletteOpen, setIsPaletteOpen] = useCustomUiState('isPaletteOpen');
 */
function useCustomUiState<TKey extends keyof MainSetCustomUiState>(
  key: TKey,
): CustomStateTuple<MainSetCustomUiState, TKey> {
  const store = useMainSetStore();
  const value = useMainSetState((state) => state.ui.custom[key]);
  const setValue = React.useCallback(
    (next: SetStateAction<MainSetCustomUiState[TKey]>) =>
      store.customUi.set(key, next),
    [store, key],
  );

  return [value, setValue];
}

/**
 * Opens / closes a dialog or drawer by its id, from any place under the `MainSetProvider`.
 *
 * @example
 * const deleteDialog = useOverlay('delete-project');
 * <Button onClick={deleteDialog.open}>Delete</Button>
 * // anywhere else
 * <Dialog dlgId="delete-project">…</Dialog>
 */
function useOverlay(id: string) {
  const store = useMainSetStore();
  const isOpen = useMainSetState(
    (state) => state.ui.overlay.byId[id]?.isOpen ?? false,
  );

  return React.useMemo(
    () => ({
      isOpen,
      open: () => store.overlay.open(id),
      close: () => store.overlay.close(id),
      toggle: () => store.overlay.toggle(id),
    }),
    [store, id, isOpen],
  );
}

interface UseThemeValue {
  /** The active runtime theme; `undefined` = the built-in theme */
  theme: MainSetTheme;
  /** Replaces the theme (or derives it from the current one); `undefined` restores the built-in one */
  setTheme: (next: SetStateAction<MainSetTheme>) => void;
}

/**
 * Reads and changes the runtime theme of the closest `MainSetProvider`.
 *
 * @example
 * const { setTheme } = useTheme();
 * setTheme((theme) => ({ ...theme, tones: { ...theme?.tones, primary: '#0f766e' } }));
 */
function useTheme(): UseThemeValue {
  const store = useMainSetStore();
  const theme = useMainSetState((state) => state.ui.theme);

  return React.useMemo(
    () => ({ theme, setTheme: store.theme.set }),
    [store, theme],
  );
}

export {
  MainSetStoreContext,
  shallowEqual,
  useCustomState,
  useCustomUiState,
  useMainSetState,
  useMainSetStore,
  useOverlay,
  useTheme,
};
export type { UseThemeValue };
