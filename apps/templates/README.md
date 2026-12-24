# Templates

Whole screens built only from `@mainset/ui-core` and `@mainset/react`, on realistic sample data. Two uses:

- **Start an app from one.** Copy its folder. There are no styles to bring along.
- **Judge a change to the library.** A button looks fine on a white page; a screen shows whether it is.

| Route               | Screen                                                                         | Source                                                     |
| ------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `/console/deploys`  | a list: filters, a table that stacks on phones, row actions, an empty state    | [console/DeploysPage.tsx](./src/console/DeploysPage.tsx)   |
| `/console/settings` | settings: forms, facts, a visitor's own theme, a danger zone                   | [console/SettingsPage.tsx](./src/console/SettingsPage.tsx) |
| `/landing`          | a product's site: hero, features, prices, questions                            | [landing](./src/landing)                                   |
| `/sign-in`          | signing in                                                                     | [sign-in](./src/sign-in)                                   |
| `/gallery`          | every component in its states, with long words, in a right-to-left section too | [gallery](./src/gallery)                                   |

## Commands

```sh
pnpm run build:packages                         # at the root, first: the app uses the built packages
pnpm --filter @mainset/templates dev
pnpm --filter @mainset/templates build
pnpm --filter @mainset/templates screenshots --out before --only console,landing
```

`screenshots` takes every screen in light and dark, on a desktop and a phone, with the Chrome on your machine. Take them
before and after a change to a token.

## Rules

- **No styles of its own.** A template that needs some has found a gap in the library
  ([layers](../../docs/architecture/layers.md#templates)).
- **Real content.** Names, amounts and errors as they would be, some of them too long.
- **It's private**, and is built in CI from the workspace, so it can't show an API that's gone.
