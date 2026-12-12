// @vitest-environment jsdom
import React from 'react';
import { RouterProvider, createMemoryRouter, useNavigate } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { render } from '../../../test/dom.js';
import { MainSetProvider } from '../../containers/MainSetContext/MainSetProvider.js';
import type {
  SessionState,
  SessionStore,
} from '../../containers/Session/index.mjs';
import { useSession, useSessionUser } from '../../containers/Session/index.mjs';
import { SecureRoute } from '../SecureRoute/SecureRoute.js';
import {
  isSafeReturnPath,
  useReturnTo,
  withReturnTo,
} from '../useReturnTo.mjs';

interface User {
  id: string;
  role: 'owner' | 'member';
}

const OWNER: User = { id: 'u1', role: 'owner' };

// A store the test drives by hand
function createStore(initial: SessionState<User>) {
  let state = initial;
  const listeners = new Set<() => void>();
  const set = (next: SessionState<User>) => {
    state = next;
    React.act(() => listeners.forEach((listener) => listener()));
  };

  const store: SessionStore<User> & { set: typeof set } = {
    set,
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

  return store;
}

function Dashboard() {
  const user = useSessionUser<User>();
  return <p>dashboard of {user.id}</p>;
}

function SignIn() {
  const { signedIn } = useSession<User>();
  const navigate = useNavigate();
  const returnTo = useReturnTo('/app');

  return (
    <button
      type="button"
      onClick={() => {
        signedIn(OWNER);
        navigate(returnTo, { replace: true });
      }}
    >
      sign in (back to {returnTo})
    </button>
  );
}

const routes = [
  { path: '/', element: <p>home</p> },
  {
    element: <SecureRoute access="anonymous" redirectTo="/app" />,
    children: [{ path: '/sign-in', element: <SignIn /> }],
  },
  {
    element: (
      <SecureRoute
        access="authenticated"
        redirectTo="/sign-in"
        fallback={<p>loading</p>}
        unavailable={<p>unavailable</p>}
      />
    ),
    children: [
      { path: '/app', element: <Dashboard /> },
      {
        path: '/app/billing',
        element: (
          <SecureRoute<User>
            access="authenticated"
            redirectTo="/sign-in"
            isAllowed={(user) => user.role === 'owner'}
            forbidden={<p>owners only</p>}
          >
            <p>billing</p>
          </SecureRoute>
        ),
      },
    ],
  },
];

let unmount: () => void = () => undefined;
afterEach(() => unmount());

function renderAt(path: string, initial: SessionState<User>) {
  const store = createStore(initial);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <MainSetProvider session={store}>
      <RouterProvider router={router} />
    </MainSetProvider>,
  );
  ({ unmount } = view);

  const location = () =>
    `${router.state.location.pathname}${router.state.location.search}`;

  return { store, container: view.container, location };
}

describe('SecureRoute access="authenticated"', () => {
  it('shows the fallback while loading, then the page', () => {
    const { store, container } = renderAt('/app', { status: 'loading' });
    expect(container.textContent).toBe('loading');

    store.set({ status: 'authenticated', user: OWNER });
    expect(container.textContent).toBe('dashboard of u1');
  });

  it('sends a signed-out visitor to sign in, with the page they wanted', () => {
    const { container, location } = renderAt('/app/billing?tab=invoices', {
      status: 'anonymous',
    });

    expect(location()).toBe(
      `/sign-in?next=${encodeURIComponent('/app/billing?tab=invoices')}`,
    );
    expect(container.textContent).toBe(
      'sign in (back to /app/billing?tab=invoices)',
    );
  });

  it('signs in and comes back to the page wanted', () => {
    const { container, location } = renderAt('/app', { status: 'anonymous' });

    React.act(() => container.querySelector('button')!.click());

    expect(location()).toBe('/app');
    expect(container.textContent).toBe('dashboard of u1');
  });

  it('shows `unavailable` when the session couldn’t be checked — no redirect', () => {
    const { container, location } = renderAt('/app', {
      status: 'unavailable',
      error: new Error('502'),
    });

    expect(location()).toBe('/app');
    expect(container.textContent).toBe('unavailable');
  });

  it('shows `forbidden` to a user isAllowed refuses', () => {
    const { store, container } = renderAt('/app/billing', {
      status: 'authenticated',
      user: OWNER,
    });
    expect(container.textContent).toBe('billing');

    store.set({ status: 'authenticated', user: { id: 'u2', role: 'member' } });
    expect(container.textContent).toBe('owners only');
  });

  it('sends the page away when the session ends while open', () => {
    const { store, location } = renderAt('/app', {
      status: 'authenticated',
      user: OWNER,
    });

    store.signedOut();

    expect(location()).toBe(`/sign-in?next=${encodeURIComponent('/app')}`);
  });

  it('sends a person who signed out to sign in, without the way back', async () => {
    const { store, location } = renderAt('/app/billing', {
      status: 'authenticated',
      user: OWNER,
    });

    await store.signOut();

    expect(location()).toBe('/sign-in');
  });
});

describe('SecureRoute access="anonymous"', () => {
  it('sends a signed-in visitor on to ?next= when it’s a page of this site', () => {
    const { location } = renderAt('/sign-in?next=%2Fapp%2Fbilling', {
      status: 'authenticated',
      user: OWNER,
    });

    expect(location()).toBe('/app/billing');
  });

  it('sends a signed-in visitor to redirectTo when ?next= leads elsewhere', () => {
    const { location } = renderAt(
      `/sign-in?next=${encodeURIComponent('//evil.example')}`,
      { status: 'authenticated', user: OWNER },
    );

    expect(location()).toBe('/app');
  });

  it('shows the page when the session couldn’t be checked', () => {
    const { container } = renderAt('/sign-in', {
      status: 'unavailable',
      error: new Error('502'),
    });

    expect(container.textContent).toBe('sign in (back to /app)');
  });
});

describe('return paths', () => {
  it('accepts only pages of this site', () => {
    expect(isSafeReturnPath('/app?x=1#y')).toBe(true);
    [
      null,
      '',
      'app',
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      '/\t/evil.example',
      '/\n/evil.example',
    ].forEach((path) => expect(isSafeReturnPath(path)).toBe(false));
  });

  it('adds the return path to a path with or without a query', () => {
    expect(withReturnTo('/sign-in', '/app')).toBe('/sign-in?next=%2Fapp');
    expect(withReturnTo('/sign-in?lang=uk', '/app', 'back')).toBe(
      '/sign-in?lang=uk&back=%2Fapp',
    );
  });
});

describe('useSession', () => {
  function Reader() {
    useSession();
    return null;
  }

  function expectRenderToThrow(element: React.ReactElement, error: RegExp) {
    const consoleError = console.error;
    console.error = () => undefined;
    try {
      expect(() => render(element)).toThrow(error);
    } finally {
      console.error = consoleError;
    }
  }

  it('throws outside a MainSetProvider', () => {
    expectRenderToThrow(<Reader />, /outside of <MainSetProvider>/u);
  });

  it('throws under a MainSetProvider without a session', () => {
    expectRenderToThrow(
      <MainSetProvider>
        <Reader />
      </MainSetProvider>,
      /has no `session`/u,
    );
  });

  it('mirrors the session into state.auth before the first subscribe', () => {
    const store = createStore({ status: 'authenticated', user: OWNER });
    let auth: unknown;
    function Auth() {
      ({ state: auth } = useSession<User>());
      return null;
    }

    ({ unmount } = render(
      <MainSetProvider session={store}>
        <Auth />
      </MainSetProvider>,
    ));
    expect(auth).toEqual({ status: 'authenticated', user: OWNER });

    store.set({ status: 'anonymous', reason: 'session-ended' });
    expect(auth).toEqual({ status: 'anonymous', reason: 'session-ended' });
  });
});
