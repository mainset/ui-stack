# State

`MainSetProvider` keeps one store for the whole app: the open overlays, the toasts, the layout's
panels, the runtime theme, and whatever state the app wants to share (who is signed in, a cart).
Components read only the part they need, and re-render only when that part changes. The
provider itself never re-renders the app.

```tsx
import { MainSetProvider } from '@mainset/react/containers';

<MainSetProvider toastRegionLabel="Notifications">
  <RouterProvider router={router} />
</MainSetProvider>;
```

| Prop                | What                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| `initialState`      | the app's own state to start from: `{ custom, ui: { custom } }`                                |
| `store`             | a store you made (`createMainSetStore()`), instead of `initialState`                           |
| `theme`             | runtime tone colors and tokens ([Theming](./theming.md#4-live-theming))                        |
| `themeStorageKey`   | keeps a visitor's own theme in the browser ([Theming](./theming.md#keeping-a-visitors-choice)) |
| `themeNonce`        | the CSP nonce for the theme's `<style>`                                                        |
| `toastRegionLabel`  | the toast list's name, in your language (default `Notifications`)                              |
| `toastDismissLabel` | the name of a toast's close button, in your language (default `Dismiss`)                       |

Mount it once, at the root. Micro-frontends that share `@mainset/react` as a Module Federation
singleton render under the host's provider and use its state.

## The state

```ts
{
  ui: {
    theme,                         // the runtime theme (`useTheme()`)
    overlay: { byId, stackIds },   // open overlays by id; the stack, top-most last
    toast: { byId, ids, announcement },
    layout: { byId },              // each Layout block's panels ([Blocks](./blocks.md))
    custom,                        // the app's own UI state
  },
  custom,                          // the app's own state
}
```

The library writes everything but the two `custom` keys, which belong to the app.

## Reading it

```tsx
import { shallowEqual, useMainSetState } from '@mainset/react/containers';

const hasOpenOverlay = useMainSetState(
  (state) => state.ui.overlay.stackIds.length > 0,
);

// A selector that builds an object: compare it shallowly, or it re-renders on every change
const counts = useMainSetState(
  (state) => ({
    toasts: state.ui.toast.ids.length,
    overlays: state.ui.overlay.stackIds.length,
  }),
  shallowEqual,
);
```

Select a primitive or a branch of the state as it is: those keep their identity until they
change. The feature hooks are selectors too: `useOverlay(id)`, `useTheme()`, `useLayout()`.

## Changing it

`useMainSetStore()` is the store, with an action per feature, for event handlers and effects:

| Action                                                   | Does                                                   |
| -------------------------------------------------------- | ------------------------------------------------------ |
| `store.overlay.open(id)` · `close(id)` · `toggle(id)`    | a `Dialog` / `Drawer` by its id                        |
| `store.toast.show(options)` · `dismiss(id)`              | a toast ([Toasts](./components.md#toasts))             |
| `store.layout.setPanel(layoutId, panel, patch)`          | a `Layout` panel (`useLayout()` is the friendlier way) |
| `store.theme.set(theme)`                                 | the runtime theme                                      |
| `store.custom.set(key, value)` · `store.customUi.set(…)` | the app's own state                                    |
| `store.getState()` · `store.subscribe(listener)`         | read it now, or on every change                        |

## The app's own state

Two keys are the app's: `state.custom` for data (a cart, a draft, the current filters) and
`state.ui.custom` for UI (a command palette that's open, the selected row). Each key works like a
`useState` shared by every component that reads it:

```tsx
import { useCustomState, useCustomUiState } from '@mainset/react/containers';

function CartButton() {
  const [cart] = useCustomState('cart');
  return <Button>Cart ({cart.length})</Button>;
}

function AddToCart({ product }: { product: Product }) {
  const [, setCart] = useCustomState('cart');
  return (
    <Button onClick={() => setCart((cart) => [...cart, product])}>Add</Button>
  );
}

const [isPaletteOpen, setIsPaletteOpen] = useCustomUiState('isPaletteOpen');
```

Start it with `initialState`:

```tsx
<MainSetProvider initialState={{ custom: { cart: [] }, ui: { custom: { isPaletteOpen: false } } }}>
```

### Who is signed in

The library doesn't know how your app signs people in, so the signed-in person is state of the app
like any other: a `user` key, set when the session answers, read anywhere.

```tsx
// Where the app starts, and after signing in or out
store.custom.set('user', await api.getCurrentUser());

// Anywhere in the app
const [user] = useCustomState('user');
if (!user) return <Link href="/sign-in">Sign in</Link>;
```

## Typing it once (`MainSetRegister`)

Declare the app's types once; every hook, action and `initialState` is checked against them:

```ts
// e.g. src/mainset.d.ts — any file of the app's compilation
import type { Product, User } from './api';

declare module '@mainset/react/containers' {
  interface MainSetRegister {
    custom: { cart: Product[]; user: User | null };
    customUi: { isPaletteOpen: boolean };
  }
}
```

With a required key in `custom` / `customUi`, the provider requires `initialState` with it.
Without a register, the custom keys are `unknown` values.

## Outside React

Make the store yourself to reach it from code that isn't a component — an API client that shows
a toast on an error, a WebSocket that opens a dialog — and hand it to the provider:

```tsx
import { MainSetProvider, createMainSetStore } from '@mainset/react/containers';

const store = createMainSetStore();

api.onError((error) =>
  store.toast.show({ tstTitle: error.message, srfTheme: 'error' }),
);

<MainSetProvider store={store}>
  <App />
</MainSetProvider>;
```

On a server, make one store per request, never one per module: a module-level store would be
shared by every visitor.
