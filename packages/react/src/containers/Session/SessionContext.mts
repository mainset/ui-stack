'use client';

import React from 'react';

/** Who is signed in. `unavailable`: it couldn't be checked (network, 5xx) — not signed out */
type SessionState<TUser> =
  | { status: 'loading' }
  | { status: 'authenticated'; user: TUser }
  | { status: 'anonymous' }
  | { status: 'unavailable'; error: unknown };

/**
 * What the provider reads: `createSession()` of `@mainset/web/session`, or any store of this
 * shape. Matched by shape, so this package doesn't depend on `@mainset/web`.
 */
interface SessionStore<TUser> {
  /** The current state: the same object until it changes */
  getState(): SessionState<TUser>;
  /** Called on every change; returns the unsubscribe */
  subscribe(listener: () => void): () => void;
  /** Asks who is signed in again, e.g. after `unavailable` */
  reload(): Promise<void>;
  /** After signing in or up: the user the API answered with */
  signedIn(user: TUser): void;
  /** The session is over */
  signedOut(): void;
  /** Signs out on the server, then here */
  signOut(): Promise<void>;
}

interface UseSessionValue<TUser> {
  state: SessionState<TUser>;
  /** The signed-in user, `null` in any other state */
  user: TUser | null;
  reload: () => Promise<void>;
  signedIn: (user: TUser) => void;
  signedOut: () => void;
  signOut: () => Promise<void>;
}

const SessionContext = React.createContext<SessionStore<unknown> | null>(null);

// NOTE: a function, not a generic arrow — the build reads `<TUser>(` as JSX
function useSessionStore<TUser>() {
  const session = React.useContext(SessionContext);
  if (!session) throw new Error('useSession() outside of <SessionProvider>');

  return session as SessionStore<TUser>;
}

/**
 * Who is signed in, re-rendering when it changes. `TUser` is the app's user type.
 *
 * @example const { user, signOut } = useSession<User>();
 */
function useSession<TUser = unknown>(): UseSessionValue<TUser> {
  const session = useSessionStore<TUser>();
  // NOTE: called through the store, never unbound — a store may use `this`
  const subscribe = React.useCallback(
    (listener: () => void) => session.subscribe(listener),
    [session],
  );
  const getState = React.useCallback(() => session.getState(), [session]);
  // NOTE: the server renders the state the store has (`loading` until it knows)
  const state = React.useSyncExternalStore(subscribe, getState, getState);

  return React.useMemo(
    () => ({
      state,
      user: state.status === 'authenticated' ? state.user : null,
      reload: () => session.reload(),
      signedIn: (user: TUser) => session.signedIn(user),
      signedOut: () => session.signedOut(),
      signOut: () => session.signOut(),
    }),
    [session, state],
  );
}

/**
 * The signed-in user, for what renders inside an `access="authenticated"` `SecureRoute` —
 * throws anywhere nobody is signed in.
 */
function useSessionUser<TUser = unknown>(): TUser {
  const { user } = useSession<TUser>();
  if (user === null) {
    throw new Error(
      'useSessionUser() with nobody signed in: use it inside <SecureRoute access="authenticated">',
    );
  }

  return user;
}

export { SessionContext, useSession, useSessionUser };
export type { SessionState, SessionStore, UseSessionValue };
