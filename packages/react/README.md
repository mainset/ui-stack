# @mainset/react

React components on [`@mainset/ui-core`](../ui-core/README.md): typed props for its classes, and the keyboard, focus and
state that CSS can't do.

```sh
pnpm add @mainset/ui-core @mainset/react
```

Load the stylesheet once, from the app's first CSS file, and put the provider at the root:

```css
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/index.css';
```

```tsx
import { Button, EmptyState } from '@mainset/react/components';
import { MainSetProvider } from '@mainset/react/containers';

export const App = () => (
  <MainSetProvider>
    <EmptyState
      empTitle="No deploys yet"
      empActions={<Button srfVariant="solid">Deploy</Button>}
    >
      Push a branch, and it shows up here.
    </EmptyState>
  </MainSetProvider>
);
```

| Import                      | Holds                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `@mainset/react/elements`   | layout, text and single elements: `Stack`, `Heading`, `Input`, `Table`, `Badge`         |
| `@mainset/react/components` | what people use: `Button`, `Field`, `Combobox`, `Dialog`, `Menu`, `EmptyState`          |
| `@mainset/react/blocks`     | parts of a page: `Layout`, `PageHeader`, `SettingsSection`, `SignIn`, `Pricing`         |
| `@mainset/react/containers` | `MainSetProvider` and its hooks: `useOverlay`, `useToast`, `useTheme`, `useCustomState` |
| `@mainset/react/hooks`      | behaviour without markup: `useColorScheme`, `useCopyToClipboard`                        |

Needs React 19.2 or newer. Works with server rendering.

**One row or column of things:** `Stack`, `HStack`, `Cluster` (flexbox). **Rows and columns that line up:** `Grid`.

## Customizing the UI

Theming (light / dark, tones and variants via props, runtime brand colors with
`<MainSetProvider theme>` and `useTheme()`): see [`docs/`](./docs/README.md).

The neutral tones are named after text: `bgColor="base"` is the band that stands out from the
page (near-black in light mode, near-white in dark), and `inverse` is what sits on it
(`txtColor="inverse"`, `srfTheme="inverse"`), the page color in both schemes. The page's own
surfaces are `bgColor` `sunken` · `default` · `raised` · `fill`
([details](../ui-core/docs/theming.md#the-neutral-tones-are-named-after-text)).

Component reference (layout, typography, forms, feedback; the `*As` props): [`docs/components.md`](./docs/components.md).

Why it's built this way: [architecture](https://github.com/mainset/ui-stack/tree/main/docs/architecture).
