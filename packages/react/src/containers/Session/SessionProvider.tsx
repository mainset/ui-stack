'use client';

import React from 'react';

import type { SessionStore } from './SessionContext.mjs';
import { SessionContext } from './SessionContext.mjs';

interface SessionProviderProps<TUser> {
  /** Who is signed in: `createSession()` of `@mainset/web/session`, or any store of its shape */
  session: SessionStore<TUser>;
  children?: React.ReactNode;
}

/**
 * Makes the session readable below it, with `useSession()` and `SecureRoute`. Mount it once,
 * around the router; the session starts loading when the first reader mounts.
 *
 * @example
 * <SessionProvider session={session}>
 *   <RouterProvider router={router} />
 * </SessionProvider>
 */
function SessionProvider<TUser>({
  session,
  children,
}: SessionProviderProps<TUser>) {
  return (
    <SessionContext.Provider value={session as SessionStore<unknown>}>
      {children}
    </SessionContext.Provider>
  );
}

export { SessionProvider };
export type { SessionProviderProps };
