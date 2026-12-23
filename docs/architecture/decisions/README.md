# Decisions

One short page per choice that was hard to make, or that someone will question in a year. They say what we chose,
what else there was, and what it cost.

|                                                  | Decision                                                              | Status         |
| ------------------------------------------------ | --------------------------------------------------------------------- | -------------- |
| [0001](./0001-look-in-ui-core.md)                | The look lives in ui-core, the behaviour in react                     | accepted       |
| [0002](./0002-themes-are-css.md)                 | A theme is a set of CSS custom properties                             | accepted       |
| [0003](./0003-typescript-is-the-source.md)       | TypeScript is the source, the Sass is generated                       | accepted       |
| [0004](./0004-no-specificity.md)                 | Components have no specificity                                        | accepted       |
| [0005](./0005-neutral-by-default.md)             | A button without a variant is neutral                                 | accepted (0.5) |
| [0006](./0006-browsers-from-2021.md)             | Browsers from 2021 are supported                                      | accepted       |
| [0007](./0007-two-css-layers.md)                 | How it works and how it looks are separate files                      | accepted       |
| [0008](./0008-prefixed-props.md)                 | Props have a prefix                                                   | accepted       |
| [0009](./0009-one-stylesheet.md)                 | One stylesheet per page, loaded by the app                            | accepted       |
| [0010](./0010-one-derivation.md)                 | The build and the browser derive colors with the same code            | accepted       |
| [0011](./0011-stateless-and-stateful.md)         | Components are stateless or stateful in the source, not in the import | accepted       |
| [0012](./0012-project-parts-stay-in-projects.md) | What knows a product stays in that product                            | accepted (0.5) |
| [0013](./0013-blocks-ship-their-source.md)       | The source of a block is in the package                               | accepted (0.5) |
| [0014](./0014-almost-no-dependencies.md)         | Almost no dependencies at runtime                                     | accepted       |
| [0015](./0015-violet-on-neutral.md)              | Violet on near-neutral grays, white cards on a tinted page            | accepted (0.5) |
| [0016](./0016-controls-sized-by-content.md)      | Controls are as tall as their content, 36px by default                | accepted       |
| [0017](./0017-visitors-theme-in-the-browser.md)  | A visitor’s theme is stored with its CSS                              | accepted (0.5) |

## Adding one

Write one when a choice is expensive to undo, or when you find yourself explaining it a second time.

1. Copy the last file and give it the next number. Numbers are never used again.
2. **Context**: what made us choose, with facts. **Decision**: what we do, in the present tense. **Consequences**: good
   and bad; a decision without a downside hasn't been thought through. **Also considered**: and why not.
3. Keep it to one page. How it works belongs on an [architecture page](../README.md), how to use it in a guide.
4. When a decision replaces another, both stay. The old one gets the status "replaced by NNNN", and the new one says what it
   replaces.
