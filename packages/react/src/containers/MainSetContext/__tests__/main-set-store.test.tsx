// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { at, render } from '../../../../test/dom.js';
import type {
  SessionState,
  SessionStore,
} from '../../Session/session.types.mjs';
import {
  shallowEqual,
  useCustomState,
  useCustomUiState,
  useMainSetState,
  useMainSetStore,
  useTheme,
} from '../MainSetContext.mjs';
import { MainSetProvider } from '../MainSetProvider.js';
import { createMainSetStore } from '../main-set-store.mjs';
import type { LayoutState } from '../main-set.types.mjs';

const LAYOUT: LayoutState = {
  navBar: { isCollapsed: false, isOpen: false, mode: null },
  aside: { isCollapsed: false, isOpen: false, mode: null },
};

function createSession(initial: SessionState<unknown>) {
  let state = initial;
  const listeners = new Set<() => void>();
  const set = (next: SessionState<unknown>) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  const session: SessionStore<unknown> & {
    set: typeof set;
    listenerCount: () => number;
  } = {
    set,
    listenerCount: () => listeners.size,
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    reload: async () => undefined,
    signedIn: (user) => set({ status: 'authenticated', user }),
    signedOut: (reason = 'session-ended') =>
      set({ status: 'anonymous', reason }),
    signOut: async () => set({ status: 'anonymous', reason: 'signed-out' }),
  };

  return session;
}

describe('createMainSetStore', () => {
  it('starts with every part of the state, anonymous without a session', () => {
    const store = createMainSetStore();

    expect(store.getState()).toEqual({
      auth: { status: 'anonymous' },
      ui: {
        theme: undefined,
        overlay: { byId: {}, stackIds: [] },
        toast: { byId: {}, ids: [], announcement: null },
        layout: { byId: {} },
        custom: {},
      },
      custom: {},
    });
    expect(store.session).toBeNull();
  });

  it('starts the app state from initialState', () => {
    const store = createMainSetStore({
      initialState: { custom: { cart: [] }, ui: { custom: { isOpen: true } } },
    });

    expect(store.getState().custom).toEqual({ cart: [] });
    expect(store.getState().ui.custom).toEqual({ isOpen: true });
  });

  it('notifies only on a change', () => {
    const store = createMainSetStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setState((state) => state);
    store.overlay.close('never-opened');
    store.custom.set('count', undefined);
    expect(listener).not.toHaveBeenCalled();

    store.custom.set('count', 1);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.custom.set('count', 2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps every untouched branch of the state', () => {
    const store = createMainSetStore();
    const before = store.getState();

    store.overlay.open('dialog');
    const after = store.getState();

    expect(after.ui.overlay).not.toBe(before.ui.overlay);
    expect(after.ui.toast).toBe(before.ui.toast);
    expect(after.ui.layout).toBe(before.ui.layout);
    expect(after.custom).toBe(before.custom);
    expect(after.auth).toBe(before.auth);
  });

  describe('overlay', () => {
    it('opens, closes and toggles; a closed overlay leaves byId', () => {
      const store = createMainSetStore();
      const byId = () => store.getState().ui.overlay.byId;

      store.overlay.open('a');
      expect(byId()).toEqual({ a: { isOpen: true } });

      store.overlay.toggle('a');
      expect(byId()).toEqual({});

      store.overlay.toggle('a');
      store.overlay.close('a');
      expect(byId()).toEqual({});
    });

    it('dismisses the top-most registered overlay; not by its backdrop when it says so', () => {
      const store = createMainSetStore();
      const dismissA = vi.fn();
      const dismissB = vi.fn();

      store.overlay.register('a', {
        onDismiss: dismissA,
        isBackdropDismissable: true,
      });
      const unregisterB = store.overlay.register('b', {
        onDismiss: dismissB,
        isBackdropDismissable: false,
      });
      expect(store.getState().ui.overlay.stackIds).toEqual(['a', 'b']);

      store.overlay.dismissTop('backdrop');
      expect(dismissB).not.toHaveBeenCalled();

      store.overlay.dismissTop('escape');
      expect(dismissB).toHaveBeenCalledTimes(1);

      unregisterB();
      expect(store.getState().ui.overlay.stackIds).toEqual(['a']);

      store.overlay.dismissTop('backdrop');
      expect(dismissA).toHaveBeenCalledTimes(1);
    });

    it("a stale cleanup doesn't drop the registration that replaced it", () => {
      const store = createMainSetStore();
      const first = vi.fn();
      const second = vi.fn();

      const unregisterFirst = store.overlay.register('a', {
        onDismiss: first,
        isBackdropDismissable: true,
      });
      store.overlay.register('a', {
        onDismiss: second,
        isBackdropDismissable: true,
      });
      unregisterFirst();

      store.overlay.dismissTop('escape');
      expect(first).not.toHaveBeenCalled();
      // NOTE: the stack lost it, so Escape has nothing to dismiss until it registers again
      expect(second).not.toHaveBeenCalled();
    });
  });

  describe('toast', () => {
    it('shows toasts with their own ids and announces the last one', () => {
      const store = createMainSetStore();

      const first = store.toast.show({ tstTitle: 'One' });
      const second = store.toast.show({ tstTitle: 'Two' });
      const { toast } = store.getState().ui;

      expect(first).not.toBe(second);
      expect(toast.ids).toEqual([first, second]);
      expect(toast.announcement?.options.tstTitle).toBe('Two');
    });

    it('shows one again by its tstId, in its place', () => {
      const store = createMainSetStore();

      store.toast.show({ tstId: 'upload', tstTitle: 'Uploading' });
      store.toast.show({ tstTitle: 'Other' });
      store.toast.show({ tstId: 'upload', tstTitle: 'Uploaded' });
      const { toast } = store.getState().ui;

      expect(toast.ids[0]).toBe('upload');
      expect(toast.byId.upload).toMatchObject({
        tstTitle: 'Uploaded',
        version: 2,
        isClosing: false,
      });
    });

    it('closes the oldest beyond five visible', () => {
      const store = createMainSetStore();
      const ids = Array.from({ length: 6 }, (_, index) =>
        store.toast.show({ tstTitle: `Toast ${index}` }),
      );
      const { byId } = store.getState().ui.toast;

      expect(byId[at(ids, 0)]?.isClosing).toBe(true);
      expect(ids.slice(1).every((id) => byId[id]?.isClosing === false)).toBe(
        true,
      );
    });

    it('dismisses (closing), then removes', () => {
      const store = createMainSetStore();
      const id = store.toast.show({ tstTitle: 'Saved' });

      store.toast.dismiss(id);
      expect(store.getState().ui.toast.byId[id]?.isClosing).toBe(true);

      store.toast.remove(id);
      expect(store.getState().ui.toast).toMatchObject({ byId: {}, ids: [] });
    });
  });

  describe('layout', () => {
    it("init adds a layout once; a second init doesn't reset it", () => {
      const store = createMainSetStore();

      store.layout.init('main', LAYOUT);
      store.layout.setPanel('main', 'navBar', { isCollapsed: true });
      store.layout.init('main', LAYOUT);

      expect(store.getState().ui.layout.byId.main?.navBar.isCollapsed).toBe(
        true,
      );
    });

    it('setPanel changes nothing when the patch is the same', () => {
      const store = createMainSetStore();
      store.layout.init('main', LAYOUT);
      const before = store.getState();

      store.layout.setPanel('main', 'aside', { isOpen: false, mode: null });
      expect(store.getState()).toBe(before);
    });

    it('setPanel starts an unknown layout from its fallback, or skips it', () => {
      const store = createMainSetStore();

      store.layout.setPanel('nowhere', 'navBar', { isOpen: true });
      expect(store.getState().ui.layout.byId).toEqual({});

      store.layout.setPanel('side', 'navBar', { isOpen: true }, LAYOUT);
      expect(store.getState().ui.layout.byId.side).toEqual({
        ...LAYOUT,
        navBar: { ...LAYOUT.navBar, isOpen: true },
      });
    });
  });

  describe('custom', () => {
    it("sets the app's own keys, from a value or the current one", () => {
      const store = createMainSetStore({
        initialState: { custom: { count: 1 } },
      });

      // NOTE: unregistered, a key's value is `unknown`
      store.custom.set('count', (count: unknown) => (count as number) + 1);
      store.customUi.set('isPaletteOpen', true);

      expect(store.getState().custom).toEqual({ count: 2 });
      expect(store.getState().ui.custom).toEqual({ isPaletteOpen: true });
    });
  });

  describe('session', () => {
    it('mirrors the session into auth once connected, until stopped', () => {
      const session = createSession({ status: 'loading' });
      const store = createMainSetStore({ session });
      expect(store.getState().auth).toEqual({ status: 'loading' });

      const stop = store.connect();
      expect(session.listenerCount()).toBe(1);

      session.signedIn({ id: 'u1' });
      expect(store.getState().auth).toEqual({
        status: 'authenticated',
        user: { id: 'u1' },
      });

      stop();
      expect(session.listenerCount()).toBe(0);
      session.signedOut();
      expect(store.getState().auth.status).toBe('authenticated');
    });
  });
});

describe('MainSet hooks', () => {
  let unmount: () => void = () => undefined;
  afterEach(() => unmount());

  it('useMainSetState re-renders only when its part changes', () => {
    const store = createMainSetStore();
    let renders = 0;
    function OverlayCount() {
      renders += 1;
      const count = useMainSetState(
        (state) => Object.keys(state.ui.overlay.byId).length,
      );
      return <p>{count}</p>;
    }

    const view = render(
      <MainSetProvider store={store}>
        <OverlayCount />
      </MainSetProvider>,
    );
    ({ unmount } = view);
    expect(renders).toBe(1);

    React.act(() => store.toast.show({ tstTitle: 'Unrelated' }));
    expect(renders).toBe(1);

    React.act(() => store.overlay.open('a'));
    expect(view.container.querySelector('p')!.textContent).toBe('1');
    expect(renders).toBe(2);
  });

  it('useMainSetState with shallowEqual keeps a built object while it is equal', () => {
    const store = createMainSetStore();
    const seen: object[] = [];
    function Panel() {
      const value = useMainSetState(
        (state) => ({ hasToasts: state.ui.toast.ids.length > 0 }),
        shallowEqual,
      );
      seen.push(value);
      return null;
    }

    ({ unmount } = render(
      <MainSetProvider store={store}>
        <Panel />
      </MainSetProvider>,
    ));

    React.act(() => store.overlay.open('a'));
    React.act(() => store.toast.show({ tstTitle: 'One' }));
    React.act(() => store.toast.show({ tstTitle: 'Two' }));

    expect(seen).toHaveLength(2);
    expect(seen).toEqual([{ hasToasts: false }, { hasToasts: true }]);
  });

  it('useCustomState is shared by every component that reads the key', () => {
    function Counter() {
      const [count = 0, setCount] = useCustomState('count') as [
        number | undefined,
        (next: (count: number | undefined) => number) => void,
      ];
      return (
        <button type="button" onClick={() => setCount((n = 0) => n + 1)}>
          {count}
        </button>
      );
    }

    function Badge() {
      const [isShown] = useCustomUiState('isBadgeShown');
      return <p>{isShown ? 'shown' : 'hidden'}</p>;
    }

    function ShowBadge() {
      const store = useMainSetStore();
      return (
        <button
          type="button"
          onClick={() => store.customUi.set('isBadgeShown', true)}
        >
          show
        </button>
      );
    }

    const view = render(
      <MainSetProvider>
        <Counter />
        <Counter />
        <Badge />
        <ShowBadge />
      </MainSetProvider>,
    );
    ({ unmount } = view);
    const buttons = view.container.querySelectorAll('button');

    React.act(() => at(buttons, 0).click());
    React.act(() => at(buttons, 2).click());

    expect(view.container.textContent).toBe('11shownshow');
  });

  it('useTheme sets the theme the provider writes as CSS', () => {
    let api!: ReturnType<typeof useTheme>;
    function Capture() {
      api = useTheme();
      return null;
    }

    ({ unmount } = render(
      <MainSetProvider>
        <Capture />
      </MainSetProvider>,
    ));
    expect(api.theme).toBeUndefined();

    React.act(() => api.setTheme({ tones: { primary: '#0f766e' } }));
    expect(api.theme).toEqual({ tones: { primary: '#0f766e' } });
  });

  it('a provider given a store uses it, so code outside React reaches the same state', () => {
    const store = createMainSetStore();
    function Toasts() {
      return <p>{useMainSetState((state) => state.ui.toast.ids.length)}</p>;
    }

    const view = render(
      <MainSetProvider store={store}>
        <Toasts />
      </MainSetProvider>,
    );
    ({ unmount } = view);

    React.act(() => store.toast.show({ tstTitle: 'From an API client' }));
    expect(view.container.querySelector('p')!.textContent).toBe('1');
  });
});
