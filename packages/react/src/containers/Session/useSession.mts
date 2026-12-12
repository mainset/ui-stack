'use client';

import React from 'react';

import {
  useMainSetState,
  useMainSetStore,
} from '../MainSetContext/MainSetContext.mjs';
import type { MainSetUser } from '../MainSetContext/main-set.types.mjs';
import type {
  SessionState,
  SessionStore,
  SignedOutReason,
} from './session.types.mjs';

interface UseSessionValue<TUser> {
  state: SessionState<TUser>;
  /** The signed-in user, `null` in any other state */
  user: TUser | null;
  reload: () => Promise<void>;
  signedIn: (user: TUser) => void;
  signedOut: (reason?: SignedOutReason) => void;
  signOut: () => Promise<void>;
}

/**
 * Who is signed in (`state.auth`), re-rendering when it changes, and what changes it. The user's
 * type is `MainSetRegister['user']`; `TUser` overrides it.
 *
 * @example const { user, signOut } = useSession();
 */
// NOTE: a function, not a generic arrow — the build reads `<TUser>(` as JSX
function useSession<TUser = MainSetUser>(): UseSessionValue<TUser> {
  const { session } = useMainSetStore();
  const state = useMainSetState((mainSetState) => mainSetState.auth);

  if (!session) {
    throw new Error(
      'useSession(): the <MainSetProvider> has no `session` to read',
    );
  }

  return React.useMemo(() => {
    // NOTE: called through the store, never unbound — a store may use `this`
    const typedSession = session as unknown as SessionStore<TUser>;
    const typedState = state as SessionState<TUser>;

    return {
      state: typedState,
      user: typedState.status === 'authenticated' ? typedState.user : null,
      reload: () => typedSession.reload(),
      signedIn: (user: TUser) => typedSession.signedIn(user),
      signedOut: (reason?: SignedOutReason) => typedSession.signedOut(reason),
      signOut: () => typedSession.signOut(),
    };
  }, [session, state]);
}

/**
 * The signed-in user, for what renders inside an `access="authenticated"` `SecureRoute` —
 * throws anywhere nobody is signed in.
 */
function useSessionUser<TUser = MainSetUser>(): TUser {
  const { user } = useSession<TUser>();
  if (user === null) {
    throw new Error(
      'useSessionUser() with nobody signed in: use it inside <SecureRoute access="authenticated">',
    );
  }

  return user;
}

export { useSession, useSessionUser };
export type { UseSessionValue };
