# Architecture

How the mainset UI is built, and why. For people who change this repository, and for those who
want to know what they build on.

## The idea in four sentences

1. **[`@mainset/ui-core`](../../packages/ui-core) owns the look**: design tokens and CSS classes that
   work in any framework, or in none.
2. **[`@mainset/react`](../../packages/react) owns the behaviour**: typed components that render those
   classes and add the keyboard, focus and state.
3. **Every visual decision is a CSS custom property**, so a product, a section, one component or a
   visitor can change it, in the browser, without a build.
4. **Parts grow from small to large**: elements → components → blocks → templates, and each level only
   uses the ones below it.

## Pages

Read them in this order the first time.

| Page                                        | Answers                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Packages](./packages.md)                   | What belongs in ui-core and what in react? How does an app or a micro-frontend load them?   |
| [Layers](./layers.md)                       | Element, component, block, container, template: what is what, and where does my part go?    |
| [Tokens and tones](./tokens-and-tones.md)   | How does a color get from the palette to a button? What are tones and variants?             |
| [Theming](./theming.md)                     | How do light, dark, a brand, a section and one component change the look?                   |
| [Live theming](./live-theming.md)           | How does an end user change the theme in the browser, and keep it?                          |
| [CSS rules](./css-rules.md)                 | How is the CSS written, so that it's easy to override and works in old browsers and in RTL? |
| [Props and recipes](./props-and-recipes.md) | Why are props prefixed? How do typed options become classes?                                |
| [Visual language](./visual-language.md)     | What makes it look like mainset? The rules, with numbers                                    |
| [Growth](./growth.md)                       | How does the library get bigger without getting worse? What comes next?                     |
| [Decisions](./decisions/README.md)          | What did we choose, what else was there, and what did it cost?                              |

## Keeping it true

- A change that breaks a rule on these pages changes the page in the same pull request.
- A choice that was hard to make gets a [decision record](./decisions/README.md#adding-one). A decision
  that is replaced isn't deleted: it's marked, and links to the new one.
- Values that change often (a color, a size) are not copied here. The generated
  [token reference](../../packages/ui-core/docs/component-tokens.md) has them. The
  [visual language](./visual-language.md) is the one exception: numbers are what it is about.
