# Sessions and secure routes

Who is signed in, for every component of the app, and routes that let visitors in by it:

| Import                        | What                                                                        |
| ----------------------------- | --------------------------------------------------------------------------- |
| `@mainset/react/containers`   | `<MainSetProvider session>`, `useSession()`, `useSessionUser()`             |
| `@mainset/react/react-router` | `SecureRoute`, `useReturnTo()` — needs `react-router` (8), an optional peer |

The session itself — who is signed in, how it's loaded — is a store the app creates, usually
with `createSession()` of `@mainset/web/session`. The provider reads any store of its shape
(`SessionStore`), so this package depends on neither `@mainset/web` nor a backend. It mirrors the
session into its state as `state.auth` ([State](./state.md)).

## Setup

```tsx
import { MainSetProvider } from '@mainset/react/containers';
import { createSession } from '@mainset/web/session';

const session = createSession<User>({
  // a user: signed in · null: signed out · throws: couldn't tell
  load: () => api.me(),
  signOut: () => api.signOut(),
});

<MainSetProvider session={session}>
  <RouterProvider router={router} />
</MainSetProvider>;
```

The session loads once the provider is mounted. A server render shows its `loading` state.

Register the user's type once, and every hook knows it — no type argument anywhere:

```ts
declare module '@mainset/react/containers' {
  interface MainSetRegister {
    user: User;
  }
}
```

## Reading it

```tsx
const { state, user, signedIn, signOut, reload } = useSession();
```

| `state.status`  | Means                                                                   |
| --------------- | ----------------------------------------------------------------------- |
| `loading`       | not known yet                                                           |
| `authenticated` | signed in: `user` (and `state.user`)                                    |
| `anonymous`     | not signed in; `state.reason` when it happened on this page (below)     |
| `unavailable`   | couldn't be checked (network, 5xx) — not signed out; `reload()` retries |

After a sign-in call, `signedIn(user)` with the user the API answered; `signOut()` ends it on
the server and here (`reason: 'signed-out'`). `signedOut()` is for a session that ended by
itself — a refresh refused (`reason: 'session-ended'`). No reason: nobody was signed in as the
page loaded. Inside an `access="authenticated"` route, `useSessionUser()` is the
user itself, never `null`. Without a registered type, pass it: `useSession<User>()`.

## Secure routes

```tsx
import { SecureRoute } from '@mainset/react/react-router';

const routes = [
  { path: '/', element: <Home /> }, // public: no SecureRoute
  {
    element: (
      <SecureRoute
        access="anonymous"
        redirectTo="/app"
        fallback={<PageSpinner />}
      />
    ),
    children: [
      { path: '/sign-in', element: <SignIn /> },
      { path: '/sign-up', element: <SignUp /> },
    ],
  },
  {
    element: (
      <SecureRoute
        access="authenticated"
        redirectTo="/sign-in"
        fallback={<PageSpinner />}
        unavailable={<TryAgain />}
      />
    ),
    children: [{ path: '/app/*', element: <App /> }],
  },
];
```

| `access`        | Signed in                                              | Signed out                      |
| --------------- | ------------------------------------------------------ | ------------------------------- |
| `authenticated` | the page (if `isAllowed`, else `forbidden`)            | to `redirectTo?next=<the page>` |
| `anonymous`     | to `?next=`, if a page of this site, else `redirectTo` | the page                        |

- **While loading**: `fallback` (default: nothing) — never a redirect.
- **`unavailable`**: an `authenticated` route shows `unavailable` (default: nothing), so an API
  down for a minute doesn't send everyone to sign in; an `anonymous` one shows its page.
- **As a layout route** (no children) it guards its child routes; around an element, that
  element.
- **Roles**: `isAllowed={(user) => user.role === 'owner'}` and a `forbidden` element. It only
  decides what to render — the API checks every call itself.
- **When the session ends** on an open page (a refresh refused), the route sends it to sign in
  at once, with the way back in `?next=`. After `signOut()` it sends it to `redirectTo` alone:
  the person chose to leave, and whoever signs in next on that device mustn't land on their
  page. So a sign-out button needs no navigation of its own: `onClick={() => signOut()}`.

### After signing in

`useReturnTo(fallback)` is the page to go back to: `?next=` if it's a page of this site, else
`fallback`. `//evil.example`, `https://…`, `/\evil.example` and paths with whitespace are
refused, so a link can't send anyone to another site after signing in.

```tsx
function SignIn() {
  const { signedIn } = useSession();
  const navigate = useNavigate();
  const returnTo = useReturnTo('/app');

  const onSubmit = async (credentials: Credentials) => {
    const { user } = await api.signIn(credentials);
    signedIn(user);
    navigate(returnTo, { replace: true });
  };
  // …
}
```

`returnToParam` on `SecureRoute` and the second argument of `useReturnTo()` rename `next`.
