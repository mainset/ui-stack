# mainset UI

A design system for web apps: a stylesheet with design tokens that works in any framework, and React components on top
of it.

|                                          |                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| [`@mainset/ui-core`](./packages/ui-core) | the look: tokens, CSS classes, recipes, themes at runtime. No framework, no dependency |
| [`@mainset/react`](./packages/react)     | typed React components: elements, components, blocks, and the provider                 |
| [`apps/templates`](./apps/templates)     | whole screens to start from (a console, a landing page, a sign-in) and a gallery       |

- **Yours in one line.** Every value is a CSS custom property. One brand color gives a whole theme, light and dark, with its
  contrast, and visitors can change it while the page is open.
- **Easy to override.** Components have no specificity: any class of yours wins.
- **Accessible.** WCAG AA contrast is a test. Keyboard and screen readers follow the WAI-ARIA patterns.
- **Any language.** Long words wrap, and one section can be right-to-left in a page that isn't.
- **Browsers from 2021.** Chrome 88, Firefox 78, Safari 14.1.

## Start

```sh
pnpm add @mainset/ui-core @mainset/react
```

```css
/* src/styles/global.css */
@import '@mainset/ui-core/styles/reset.css'; /* optional, first */
@import '@mainset/ui-core/styles/index.css';
```

```tsx
import { Button } from '@mainset/react/components';
import { MainSetProvider } from '@mainset/react/containers';

import './styles/global.css';

export const App = () => (
  <MainSetProvider theme={{ tones: { primary: '#0f766e' } }}>
    <Button srfVariant="solid">Deploy</Button>
  </MainSetProvider>
);
```

## Documentation

- [Use and customize ui-core](./packages/ui-core/docs/README.md)
- [Use the React components](./packages/react/docs/README.md)
- [Architecture and decisions](./docs/architecture/README.md)
- [Migrate from 0.4 to 0.5](./docs/migration/0.5.md)

## Work on it

Node and pnpm in the versions of [`package.json`](./package.json).

```sh
pnpm install
pnpm dev                                      # builds the packages, then watches them
pnpm --filter @mainset/templates dev          # the templates and the gallery
pnpm run codegen:check && pnpm run lint && pnpm run test
```

After a change to a token or an option: `pnpm --filter @mainset/ui-core codegen`. Before you add a part, read
[where it goes](./docs/architecture/layers.md#where-does-my-part-go).
