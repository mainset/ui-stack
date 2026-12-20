'use client';

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import type { MainSetUser } from '../../containers/MainSetContext/main-set.types.mjs';
import { useSession } from '../../containers/Session/useSession.mjs';
import { RETURN_TO_PARAM, useReturnTo, withReturnTo } from '../useReturnTo.mjs';

interface SecureRouteProps<TUser> {
  /**
   * Who may open its routes: `authenticated` — signed-in visitors (the app), `anonymous` —
   * signed-out ones (sign-in, sign-up). A public route needs no `SecureRoute`
   */
  access: 'authenticated' | 'anonymous';
  /**
   * `authenticated`: where a signed-out visitor goes, with the page they wanted in `?next=` —
   * not after signing out themselves: nothing to come back to.
   * `anonymous`: where a signed-in one goes, when `?next=` isn't a page of this site
   */
  redirectTo: string;
  /** `authenticated`: whether this user may open it, e.g. by role; `forbidden` renders if not */
  isAllowed?: ((user: TUser) => boolean) | undefined;
  /** Shown to a signed-in user `isAllowed` refuses @default nothing */
  forbidden?: React.ReactNode;
  /** Shown while the session is loading @default nothing */
  fallback?: React.ReactNode;
  /** `authenticated`: shown when the session couldn't be checked (network, 5xx) @default nothing */
  unavailable?: React.ReactNode;
  /** The query parameter of the page to come back to @default 'next' */
  returnToParam?: string | undefined;
  /** What it guards; without children, the child routes (`<Outlet />`) */
  children?: React.ReactNode;
}

/**
 * Lets a route's visitors in by whether they're signed in: the `session` of the `MainSetProvider`
 * above.
 * As a layout route it guards its child routes; around an element, that element.
 *
 * NOTE: it decides what to render, not what's allowed — the API checks every call itself.
 *
 * @example
 * const routes = [
 *   { path: '/', element: <Home /> }, // public
 *   {
 *     element: <SecureRoute access="anonymous" redirectTo="/app" />,
 *     children: [{ path: '/sign-in', element: <SignIn /> }],
 *   },
 *   {
 *     element: <SecureRoute access="authenticated" redirectTo="/sign-in" fallback={<PageSpinner />} />,
 *     children: [{ path: '/app/*', element: <App /> }],
 *   },
 * ];
 */
function SecureRoute<TUser = MainSetUser>({
  access,
  redirectTo,
  isAllowed,
  forbidden = null,
  fallback = null,
  unavailable = null,
  returnToParam = RETURN_TO_PARAM,
  children,
}: SecureRouteProps<TUser>): React.ReactNode {
  const { state } = useSession<TUser>();
  const location = useLocation();
  const returnTo = useReturnTo(redirectTo, returnToParam);
  const content = children ?? <Outlet />;

  if (state.status === 'loading') return fallback;

  if (access === 'anonymous') {
    // NOTE: `unavailable` shows the page too — signing in will tell what's wrong
    return state.status === 'authenticated' ? (
      <Navigate to={returnTo} replace />
    ) : (
      content
    );
  }

  if (state.status === 'unavailable') return unavailable;
  if (state.status === 'anonymous') {
    // NOTE: whoever signs in next on this device mustn't land on the last person's page
    if (state.reason === 'signed-out')
      return <Navigate to={redirectTo} replace />;

    const wanted = `${location.pathname}${location.search}${location.hash}`;
    return (
      <Navigate to={withReturnTo(redirectTo, wanted, returnToParam)} replace />
    );
  }

  return !isAllowed || isAllowed(state.user) ? content : forbidden;
}

export { SecureRoute };
export type { SecureRouteProps };
