# Growth

How the library gets bigger without getting worse, and what's next.

## Where new parts come from

```
an app needs something
      │
      ▼
it's built in the app, from elements
      │                         a second product, or a clearly different screen, needs it
      ▼
it's made general, and moves into the library        → its app copy is deleted
      │                         several of them always appear together
      ▼
a block, then a template
```

Nothing enters because a library "should have" it. The [test](./layers.md#what-enters-the-library) is two real
uses. The parts that left in 0.5 had one each, or none.

Leaving is normal too. A part that turns out to belong to one product goes back to it, in a release that says so,
with the file to copy ([0.5](../migration/0.5.md#parts-that-left)).

## How others use it

| They want                          | They take                                                                               |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| components in a React app          | the two packages                                                                        |
| the look, in another framework     | ui-core: the stylesheet and the recipes                                                 |
| the structure, with their own look | `styles/normalize.css`                                                                  |
| a section that almost fits         | the source of a [block](./decisions/0013-blocks-ship-their-source.md), from the package |
| a screen to start from             | a [template](../../apps/templates)                                                      |

The packages stay a dependency that is updated. What is copied is only what people change anyway: composition and
texts. So a fix in a button reaches everyone, and nobody has to merge our sign-in page into theirs.

## What's next

In this order, each when it's needed:

1. **More blocks**, where people start and where a design shows: a site's header and footer, a hero, features,
   questions and answers; a billing page, a team's members, an activity list, a first-run checklist.
2. **More templates** made of them: documentation, a blog, account settings, an admin panel. A template is the test
   that the blocks work together.
3. **A place to see them**: each block and template live, with its code, the theme picker, and light, dark, phone
   and RTL side by side. The [gallery](../../apps/templates/src/gallery) is its first version.
4. **Charts**, as a package of their own (`@mainset/charts`) on the same tokens. They need a dependency and a
   lot of code, which someone who has no charts shouldn't get.
5. **A stylesheet with only the elements in use**, when the full one is too big for a landing page.

## What it won't be

- **A page builder or a low-code tool.** Blocks are code.
- **A utility-class framework.** Layout has typed props, and your own CSS works next to them.
- **Everything.** No carousel, rating, rich text editor, color picker or tree view until two products need one. A
  good specialized library does those better, and can read our tokens.

## Rules for getting bigger

- **A release names its breaking changes** and what to do about each, in [`docs/migration`](../migration).
- **A new part doesn't add global tokens.** It adds its own, on top of the existing ones.
- **A new part doesn't add a dependency.** The one we have, Floating UI, is there because positioning a popup in
  every browser is a product of its own ([decision 0014](./decisions/0014-almost-no-dependencies.md)).
- **The stylesheet has a budget**: 33 KB with gzip in 0.5, 27 KB before the new parts. An element that costs more than
  it's used is a component of someone's app.
- **Templates are built in CI from the workspace**, so an example can't show an API that's gone.
