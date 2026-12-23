# Theming in React (`@mainset/react`)

Components render ui-core classes, and ui-core's CSS custom properties do all the theming. In
React you:

1. set the color scheme with a `data-theme` attribute,
2. pick tones and variants with props,
3. override tokens with your own CSS, as in [Theming with CSS](../../ui-core/docs/css-overrides.md),
4. optionally, set brand colors at runtime with `<MainSetProvider theme>` and `useTheme()`
   ([live theming](#4-live-theming)).

Steps 1–3 are plain CSS and attributes, with no runtime cost. Only step 4 runs JS.

## Setup

```tsx
import { MainSetProvider } from '@mainset/react/containers';

import './styles/global.css';

export function App() {
  return (
    // overlays (dialogs, drawers), toasts, and the optional runtime `theme`
    <MainSetProvider>
      <Routes />
    </MainSetProvider>
  );
}
```

```css
/* src/styles/global.css */
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/index.css'; /* every component's CSS and the tokens */
@import './app-theme.css'; /* your token overrides */
```

Components import no CSS: the one stylesheet styles them all. It's imported from CSS so the reset
stays first: a formatter that sorts JS imports would put it after the components, and undo them.
In a micro-frontend graph (Module Federation), the shell imports it, and a remote only in the
entry it runs on its own. For your own breakpoints or tones, build the stylesheet with them:
[custom builds](../../ui-core/docs/custom-builds.md).

## 1. Color scheme

Put `data-theme` on `<html>`, preferably in the server-rendered markup so the first paint is right:

```html
<html lang="en" data-theme="system"></html>
```

Any element can start its own scheme. It's an ordinary attribute in JSX:

```tsx
<footer data-theme="dark">…</footer>
<Surface data-theme="light" srfVariant="soft">A light card on a dark page</Surface>
```

### A scheme switcher: `useColorScheme()`

`useColorScheme()` from `@mainset/react/hooks` keeps the visitor's choice in `localStorage` and
writes the resolved `light` / `dark` to `<html data-theme>`, so your own CSS only needs
`[data-theme='dark']` selectors. While the choice is `system`, the page follows the OS (and a
choice made in another tab):

```tsx
import { useColorScheme } from '@mainset/react/hooks';

function ColorSchemeSelect() {
  const { colorScheme, setColorScheme } = useColorScheme();

  return (
    <select
      value={colorScheme}
      onChange={(event) =>
        setColorScheme(event.target.value as 'light' | 'dark' | 'system')
      }
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
```

- `colorScheme`: the choice, `light` · `dark` · `system`.
- `resolvedColorScheme`: what the page shows, `light` · `dark`. `undefined` on the server and
  while hydrating, so show a scheme icon with `[data-theme]` CSS, not with this value.
- `setColorScheme(scheme)`: `system` forgets the choice. It applies synchronously, so it can run
  inside `document.startViewTransition()` for a cross-fade.
- `useColorScheme({ storageKey })`: another `localStorage` key (default `ms-color-scheme`).

To avoid a light flash before React hydrates, run `colorSchemeScript()` inline in `<head>`, with
the same key as the hook:

```tsx
import { colorSchemeScript } from '@mainset/react/hooks';

<script dangerouslySetInnerHTML={{ __html: colorSchemeScript() }} />;
```

In a static HTML template, paste its output:

```html
<html data-theme="system">
  <head>
    <script>
      try {
        var s = localStorage.getItem('ms-color-scheme');
        document.documentElement.dataset.theme =
          s === 'light' || s === 'dark'
            ? s
            : matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light';
      } catch (e) {}
    </script>
  </head>
</html>
```

`data-theme="system"` stays as the fallback without JavaScript, where ui-core follows the OS by
itself.

## 2. Tones and variants via props

| Prop         | On                                                       | Does                                                                                            |
| ------------ | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `srfTheme`   | `Surface`, `Button`, `ButtonBasic`, `Badge`, `CardBasic` | sets the tone (`.ms-tone-*`) for the element and its subtree                                    |
| `srfVariant` | same                                                     | `solid` · `soft` · `outlined` · `ghost`; none: neutral                                          |
| `srfHover`   | same                                                     | which roles change on hover: `bg` · `border` (outlined: neutral at rest) · `all`                |
| `bgColor`    | `Surface` (and the components above), `Section`          | background = `--ms-color-{tone}-solid`; `sunken` · `default` · `raised` · `muted`: the scheme's |
| `brdColor`   | `Surface` (and the components above)                     | border color = `--ms-color-{tone}-accent`; `subtle` · `default` · `strong`                      |
| `txtColor`   | `Heading`, `Paragraph`, `TextSection`                    | text color = `--ms-color-{tone}-text`                                                           |

```tsx
import { Button } from '@mainset/react/components';
import { Badge, Surface } from '@mainset/react/elements';

<Button>Cancel</Button>                                       {/* plain: neutral */}
<Button srfVariant="solid">Save</Button>                      {/* primary by default */}
<Button srfTheme="error">Delete</Button>                      {/* plain, its text in the tone */}
<Badge srfTheme="success" srfVariant="soft">Paid</Badge>
```

### Tone a whole subtree

The tone is inherited, so a parent sets it once for every child:

```tsx
<Surface srfTheme="warning" srfVariant="soft">
  <Paragraph>Your trial ends in 3 days.</Paragraph>
  <Button srfVariant="solid">Upgrade</Button> {/* warning, without a prop */}
</Surface>
```

For a parent that isn't a Surface, use the recipe:

```tsx
import { toneRecipe } from '@mainset/ui-core';

<div className={toneRecipe('error')}>…</div>; // → "ms-tone-error"
```

Tones and colors are **not responsive props**: a button doesn't change color at a breakpoint.

## 3. Overriding tokens

Global and scheme overrides go in a stylesheet, see
[Theming with CSS](../../ui-core/docs/css-overrides.md#3-re-brand-change-a-tone) and the
[scheme-aware pattern](../../ui-core/docs/css-overrides.md#scheme-aware-overrides).

For one element, pass the custom property through `className` (preferred) or `style`:

```tsx
<Button className="checkout-button" srfVariant="solid">Pay</Button>
// .checkout-button { --ms-control-radius: 0; }

<Button style={{ '--ms-control-radius': '0' } as React.CSSProperties}>Pay</Button>
```

Overriding `--ms-tone-*` works only on an element that carries the tone itself, i.e. one with
`srfTheme` set. See [where an override applies](../../ui-core/docs/css-overrides.md#where-an-override-applies).

## 4. Live theming

Brand colors that are only known at runtime (per tenant, or picked by the user) go in the
provider. Every other role is derived exactly like the shipped CSS, by `createTheme()` from
`@mainset/ui-core/theme`; see [its options](../../ui-core/docs/live-theming.md#createthemeoptions).

`MainSetProvider` takes the theme and renders it as one `<style>` element, so it's
server-rendered with the page (no flash of the default brand) and updated on the client:

```tsx
import { MainSetProvider } from '@mainset/react/containers';

export function App({ brandColor }: { brandColor?: string }) {
  return (
    <MainSetProvider theme={{ tones: { primary: brandColor } }}>
      <Routes />
    </MainSetProvider>
  );
}
```

`useTheme()` reads and changes it from anywhere below the provider:

```tsx
import { useTheme } from '@mainset/react/containers';

function BrandColorPicker() {
  const { theme, setTheme } = useTheme();
  const current = theme?.tones?.primary;

  return (
    <input
      type="color"
      value={typeof current === 'string' ? current : '#8b14fd'}
      onChange={(event) => {
        const primary = event.target.value;
        setTheme((current) => ({
          ...current,
          tones: { ...current?.tones, primary },
        }));
      }}
    />
  );
}
```

- `onChange` on a color input fires on every move, so the page follows the cursor.
- `setTheme(undefined)` restores the built-in theme.
- `setTheme` changes survive re-renders, including an inline `theme={{ … }}` object. A `theme` prop
  with **different content** replaces them (e.g. after loading another tenant's brand).
- `themeNonce` sets a CSP nonce on the `<style>` element.
- `useTheme()` only handles tone colors and tokens. The color **scheme** is the `data-theme`
  attribute, see [A scheme switcher](#a-scheme-switcher-usecolorscheme).

### Keeping a visitor's choice

`themeStorageKey` keeps what the visitor picks in their browser. It's there on every page and every
visit, and in their other tabs at once:

```tsx
import { MainSetProvider } from '@mainset/react/containers';
import { THEME__STORAGE_KEY } from '@mainset/ui-core/theme';

<MainSetProvider themeStorageKey={THEME__STORAGE_KEY}>
  <Routes />
</MainSetProvider>;
```

```tsx
import { RadioCard } from '@mainset/react/components';
import { THEME__PRESETS } from '@mainset/ui-core/theme';

function ThemePicker() {
  const { setTheme } = useTheme();

  return (
    <div role="radiogroup" aria-label="Color">
      <RadioCard
        name="theme"
        defaultChecked
        onChange={() => setTheme(undefined)}
      >
        Violet
      </RadioCard>
      <RadioCard name="theme" onChange={() => setTheme(THEME__PRESETS.teal)}>
        Teal
      </RadioCard>
    </div>
  );
}
```

- The visitor's pick wins over the `theme` prop (your brand, a tenant's). `setTheme(undefined)`
  forgets it, and their next visit starts from the prop again.
- On a server-rendered page, add `savedThemeScript()` to the `<head>`, after the stylesheets, so
  the built-in colors don't flash first:

  ```tsx
  import { savedThemeScript } from '@mainset/ui-core/theme';

  <script dangerouslySetInnerHTML={{ __html: savedThemeScript() }} />;
  ```

- Kept per account instead, so it follows the person to another device: save the `theme` object
  in your database and pass it back as the `theme` prop. The first paint is right without a script.

## Your own components

Build on the same contract and your components theme for free:

```tsx
import type { ElementColor } from '@mainset/ui-core';
import { cnx, surfaceRecipe } from '@mainset/ui-core';

function Callout({
  tone,
  className,
  ...props
}: { tone?: ElementColor } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cnx(
        className,
        surfaceRecipe({ srfTheme: tone, srfVariant: 'soft' }),
        'callout',
      )}
      {...props}
    />
  );
}
```

```css
.callout {
  border-inline-start: 4px solid var(--ms-tone-accent); /* follows tone and scheme */
}
```

Read `--ms-tone-*` and `--ms-color-*` tokens in your CSS, never palette colors or hex values.
