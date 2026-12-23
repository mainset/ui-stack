# Props and recipes

How `<Button srfVariant="solid" ctlSize="lg">` becomes three classes, with one list of options behind the types,
the CSS and the runtime.

## One config, three outputs

```ts
// packages/ui-core/src/elements/tag/tag.constants.mts
const TAG__CLASS_NAME_CONFIG = {
  baseClass: 'ms-tag',
  classNameDefinitionByPropName: {
    tagSize: {
      modifier: 'size',
      options: ['sm', 'base'],
      defaultValue: 'base',
    },
  },
} as const satisfies ClassNameFromPropConfig;
```

```
                     ┌─ types      tagSize?: 'sm' | 'base'
the config  ─────────┼─ runtime    tagSize="sm"  →  "ms-tag ms-tag--size-sm"
                     └─ codegen    a Sass map; an option without CSS fails the build
```

Add an option in one place, and TypeScript, the editor's autocomplete and the build all know it. Forget its CSS
and nothing ships ([decision 0003](./decisions/0003-typescript-is-the-source.md)).

## Recipes

A **recipe** is a function from props to a class string. A button isn't one class: it's a surface (tone and
variant), a control (size) and a button. `buttonRecipe()` puts them together:

```ts
buttonRecipe({ srfVariant: 'solid', srfTheme: 'error', ctlSize: 'sm' });
```

React components call the same recipes. So can Vue, a server template, or an app's own component that should
look like a button.

## Why props have prefixes

`srfVariant`, `ctlSize`, `txtSize`, `fldLabel`. The prefix says which part owns the prop
([decision 0008](./decisions/0008-prefixed-props.md)):

- **Nothing collides.** `size`, `color`, `title`, `label` and `width` are HTML attributes. Ours never shadow
  them, so every component passes all native attributes on.
- **Parts combine.** A button has the props of a surface, a control and a button. Without prefixes `size` would
  be a question.
- **You can search for it.** `grep -r ctlSize` finds every sized control in a codebase, and nothing else.

The rules:

| Prop                    | Rule                                                | Example                            |
| ----------------------- | --------------------------------------------------- | ---------------------------------- |
| any of ours             | three or four letters of its part                   | `tblStackedBelow`                  |
| of a block              | `bl` and three letters                              | `blPghTitle`                       |
| a boolean               | reads as a sentence                                 | `btnIsPending`, `cdbHasCopyButton` |
| an event                | `On` and what happened                              | `cmbOnValueChange`                 |
| the tag to render       | ends with `As`                                      | `btnAs={Link}`                     |
| a text of the interface | ends with `Label` or `Text`, has an English default | `scvRevealLabel`                   |
| a native attribute      | its own name, without a prefix                      | `disabled`, `name`, `onClick`      |

`className`, `style`, `ref` and every other native attribute reach the element. A component that swallows one is a
bug.

## Responsive props

`flxDirection={{ base: 'column', md: 'row' }}`: a value from that width up, until the next one.

**Only layout and text size are responsive.** Color, tone, radius and control size are not. A button that changes
its color on a phone is a different button.

There are [two ways](../../packages/ui-core/README.md#responsive-props) to do it in CSS, chosen per prop: a class
per option where there are few, one CSS variable where there are many.

## Controlled or not

- **A form field is native and uncontrolled**: `name` and `defaultValue`, read with `FormData` on submit. It works
  before the script has loaded, and typing re-renders nothing.
- **A value that isn't text** (a number, a date, a choice from a list) can be controlled: `nmbValue` with
  `nmbOnValueChange`. Leave them out and the component keeps it, and still submits it under its `name`.
- **Open and closed** belongs to whoever needs it: a menu keeps it, a dialog is opened by its id from anywhere, a
  confirmation is told.
