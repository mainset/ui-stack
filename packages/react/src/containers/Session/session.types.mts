/**
 * Why nobody is signed in, when the page saw it happen: `signed-out` — the person chose to leave,
 * `session-ended` — it expired or was revoked
 */
type SignedOutReason = 'signed-out' | 'session-ended';

/** Who is signed in. `unavailable`: it couldn't be checked (network, 5xx) — not signed out */
type SessionState<TUser> =
  | { status: 'loading' }
  | { status: 'authenticated'; user: TUser }
  /** `reason`: none when nobody was signed in as the page loaded */
  | { status: 'anonymous'; reason?: SignedOutReason | undefined }
  | { status: 'unavailable'; error: unknown };

/**
 * What `MainSetProvider` mirrors into `state.auth`: `createSession()` of `@mainset/web/session`,
 * or any store of this shape. Matched by shape, so this package doesn't depend on `@mainset/web`.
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
  /** The session is over — `session-ended` unless another reason is given */
  signedOut(reason?: SignedOutReason): void;
  /** Signs out on the server, then here — reason `signed-out` */
  signOut(): Promise<void>;
}

export type { SessionState, SessionStore, SignedOutReason };
