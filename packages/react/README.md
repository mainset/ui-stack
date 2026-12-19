Rule of thumb:

- Flexbox is for 1-dimensional layout (aligning items in a single Row OR a single Column).
- CSS Grid is for 2-dimensional layout (aligning things in Rows AND Columns simultaneously) or when you need strict alignment across multiple elements.

## Customizing the UI

Theming (light / dark, tones and variants via props, runtime brand colors with
`<MainSetProvider theme>` and `useTheme()`): see [`docs/`](./docs/README.md).

The neutral tones are named after text: `bgColor="base"` is the band that stands out from the
page (near-black in light mode, near-white in dark), and `inverse` is what sits on it
(`txtColor="inverse"`, `srfTheme="inverse"`), the page color in both schemes. The page's own
surfaces are `bgColor` `sunken` · `default` · `raised` · `fill`
([details](../ui-core/docs/theming.md#the-neutral-tones-are-named-after-text)).

Component reference (layout, typography, forms, feedback; the `*As` props): [`docs/components.md`](./docs/components.md).
