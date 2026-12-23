# Customizing `@mainset/react`

Guides for developers (and AI agents) who adapt the look of React products built on mainset.

`@mainset/react` is a thin adapter: components map props to
[`@mainset/ui-core`](../../ui-core/docs/README.md) classes and add behaviour. All visuals (colors,
sizes, radius, dark mode) are ui-core CSS custom properties, so you customize React components
with ui-core's tokens, plus a few React APIs:

| Guide                                      | Read it when you want to…                                                                                                                                                       |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Theming in React](./theming.md)           | switch light / dark, set tones and variants via props, theme a subtree, set brand colors at runtime (`<MainSetProvider theme>`, `useTheme()`), build your own themed components |
| [Components](./components.md)              | find a component and its props: layout, typography, forms (`Field`, uncontrolled inputs), feedback; the `*As` and prefix conventions                                            |
| [Blocks: Layout](./blocks.md)              | frame a page or a whole app: header, navbar, content, footer, aside; panels that push the content or slide over it (`Layout`, `useLayout()`)                                    |
| [State](./state.md)                        | read and change what the `MainSetProvider` keeps (`useMainSetState()`, the store), keep the app's own shared state there (`useCustomState()`), type it once (`MainSetRegister`) |
| [Sessions and secure routes](./session.md) | know who is signed in anywhere in the app (`<MainSetProvider session>`, `useSession()`), let routes in by it (`SecureRoute`), come back after signing in (`useReturnTo()`)      |

The underlying model and the CSS-level options live in ui-core's docs:

| Guide                                                              | For                                                  |
| ------------------------------------------------------------------ | ---------------------------------------------------- |
| [Theming overview](../../ui-core/docs/theming.md)                  | tokens, tones, color schemes, why overrides win      |
| [Theming with CSS](../../ui-core/docs/css-overrides.md)            | stylesheet overrides (re-brand, dark mode, sections) |
| [Live theming (`createTheme`)](../../ui-core/docs/live-theming.md) | the options behind the provider's `theme` prop       |
| [Token reference](../../ui-core/docs/tokens.md)                    | the global `--ms-*` custom properties                |
| [Component tokens](../../ui-core/docs/component-tokens.md)         | every `--ms-{component}-*` custom property           |
