# Packages

```
@mainset/ui-core            tokens · CSS · class-name configs · recipes · createTheme()
      ▲                     no framework, no runtime dependency
      │
@mainset/react              typed components · keyboard, focus, state · provider and store
      ▲                     needs react; one dependency, @floating-ui/react-dom
      │
apps/templates (private)    whole screens and a gallery, built only from the two
```

An arrow means "imports". It never points down: ui-core doesn't know that React exists.

## What each one owns

| A question about…                              | Is answered in | For example                                          |
| ---------------------------------------------- | -------------- | ---------------------------------------------------- |
| color, size, radius, shadow, type, motion      | ui-core        | how tall is a button, what does an error look like   |
| the markup and the states the CSS expects      | ui-core        | `aria-selected="true"` on a row highlights it        |
| which options exist (`srfVariant`, `ctlSize`)  | ui-core        | the TypeScript config the classes are generated from |
| a key press, focus, a timer, an open popup     | react          | Escape closes a dialog and gives the focus back      |
| what a component is called and what it accepts | react          | `<Button btnIsPending>`                              |

**The test:** if a Vue or a server-rendered app would need it too, it goes into ui-core. That's why
every element is documented as [plain HTML classes](../../packages/ui-core/docs/elements.md) too, and
why react has no colors of its own.

## Entry points

| Import                                                                       | What                                                   | Runs in             |
| ---------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------- |
| `@mainset/ui-core`                                                           | class-name configs, recipes, types                     | anywhere            |
| `@mainset/ui-core/theme`                                                     | `createTheme()`, presets, a visitor's saved theme      | browser and server  |
| `@mainset/ui-core/build`                                                     | `buildStylesheet()`: own breakpoints and tones         | Node, at build time |
| `@mainset/ui-core/styles/*`                                                  | the stylesheet, the reset, the fonts, a headless layer | —                   |
| `@mainset/react/elements`, `/components`, `/blocks`, `/containers`, `/hooks` | one entry per [layer](./layers.md)                     | browser and server  |

Every entry is a list of files, one per part (no bundle), so an app gets only what it imports.

## One stylesheet per page

Components import no CSS. The app loads one stylesheet, once
([decision 0009](./decisions/0009-one-stylesheet.md)):

```css
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/index.css';
```

The order of the rules is then ours, not the bundler's, and server-rendered pages have their styles
before any script. The price is that a page also loads the CSS of parts it doesn't use, so the size
of the whole stylesheet is something we watch: a pull request that adds an element says how much it adds.

## Micro-frontends

With Module Federation, several apps share one page:

- **The shell** loads the stylesheet and mounts the `MainSetProvider`. Remotes do neither, except in
  the entry they run on their own.
- **`@mainset/react` and `react` are shared singletons**, so a remote opens its dialogs and toasts through
  the shell's provider.
- **One stylesheet serves everyone**, so the whole graph moves to a new ui-core together.
- **Only the shell calls `applyTheme()`.** There is one theme per document, and it reaches every remote,
  because it's CSS.

Details: [the package README](../../packages/ui-core/README.md#usage).
