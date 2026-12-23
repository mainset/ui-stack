# Layers

```
templates     a whole screen          apps/templates           copied by the people who need one
blocks        a part of a page        @mainset/react/blocks    a sign-in, a page header, an app's frame
components    one thing people use    @mainset/react/components   a button, a dialog, a date picker
elements      one ui-core class       @mainset/react/elements  a box, a heading, a table, a badge
──────────────────────────────────────────────────────────────────────────────────────────────
tokens and CSS                        @mainset/ui-core

beside them:  containers  the provider, mounted once: overlays, toasts, theme, shared state
              hooks       behaviour without markup
```

A layer uses the ones below it, never the ones above. If an element needs a component, it isn't an
element.

## What each layer is

### Elements

One ui-core class with typed props. No state, no effects. `Box`, `Stack`, `Heading`, `Surface`, `Input`,
`Table`, `DescriptionList`.

Most are layout and text: they replace the one-off CSS an app would write.

### Components

What a person sees as one thing. Built from elements, and it may keep its **own** UI state: open,
selected, copied. It never fetches, never knows a route, a user or a product.

The source has two folders, `stateless/` and `stateful/`. That's for us, to know which ones a server can
render without a client script. Both are exported from `@mainset/react/components`, so a component that
moves between them keeps its import ([decision 0011](./decisions/0011-stateless-and-stateful.md)).

### Blocks

A part of a page with its structure decided: `PageHeader`, `SettingsSection`, `SignIn`, `Pricing`,
`Layout`. You fill the parts, the block places them.

- A block is made of elements and components. Its own CSS is only **composition**: where the parts go.
  When a block needs a color or a shadow, that's a missing element.
- A block has no texts of its own, except defaults you can translate.
- A block is the first layer where "almost fits" is normal. So its
  [source ships in the package](./decisions/0013-blocks-ship-their-source.md), to be copied and changed.

### Templates

A whole screen with realistic content, in [`apps/templates`](../../apps/templates). Never published:
people copy it.

A template has **no styles of its own**. One that needs some has found a gap in the library, and that's
half of why they exist: the look is judged on whole screens, not on a button on a white page. The other
half is the [gallery](../../apps/templates/src/gallery), with every component in its states.

### Containers and hooks

`containers` is what lives once per app: `MainSetProvider`, its store, and the hooks that read it
([state](../../packages/react/docs/state.md)). `hooks` is behaviour with no markup, e.g. `useColorScheme()`.

## Where does my part go?

1. **Does it know a product?** A DNS record, a plan's limits, a session, an API. → It stays in that
   product ([decision 0012](./decisions/0012-project-parts-stay-in-projects.md)).
2. **Is it a whole screen?** → A template.
3. **Is it a section of a page, made of parts we have?** → A block.
4. **Does it have state, or combine elements into one thing?** → A component.
5. **Is it one class with options?** → An element: ui-core first, then the React one.
6. **Is it behaviour without markup?** → A hook, if two components need it. Until then, it stays in the one.

## What enters the library

All of these, or it waits:

- **Two real uses**, in different products or on clearly different screens. One use is a feature of an app.
- **It can be described without naming a product.** `Meter`, not `UsageMeter`; `CodeBlock`, not
  `ApiKeySnippet`.
- **It can't be done well with what's there.** Three elements in a row aren't a component.
- **It's worth its CSS and its docs** to people who will never use it: everyone downloads the stylesheet.

And when it enters, it comes complete:

| ui-core                                                 | react                                                   |
| ------------------------------------------------------- | ------------------------------------------------------- |
| `_{element}.tokens.scss`: its `--ms-{element}-*` tokens | the component, its props documented in place            |
| `{element}-normalize.scss`: how it works                | the keyboard and ARIA pattern of its WAI-ARIA role      |
| `{element}.scss`: how it looks                          | tests of the behaviour, and of the examples in the docs |
| `{element}.constants.mts`: its options                  | a section in `docs/components.md`                       |
| a section in `docs/elements.md`, with plain HTML        | an example in the gallery, with long text and in RTL    |

Texts a screen reader or a person reads are props with an English default, never fixed.
