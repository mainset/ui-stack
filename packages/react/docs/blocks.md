# Blocks

Blocks are whole compositions whose structure is defined: you fill their parts, they lay them out
and behave. Their classes start with `ms-block-`, their props with `bl` + the block (`blLay*`).
They keep their state in the `MainSetProvider` ([State](./state.md)), so anything on the page
can reach it.

| Import                  | Block                   |
| ----------------------- | ----------------------- |
| `@mainset/react/blocks` | `Layout`, `useLayout()` |

## Layout

The skeleton of a page or an app: a header on top, a navbar at the inline start, the content
with its footer, an aside at the inline end. Every part is optional, and none has content of
its own.

```tsx
import { Layout } from '@mainset/react/blocks';
import { NavList } from '@mainset/react/components';

function AppLayout() {
  return (
    <Layout>
      <Layout.Header blLayScrolledVariant="elevated">
        <Layout.Toggle />
        <Logo />
        <AccountMenu />
      </Layout.Header>
      <Layout.NavBar aria-label="Main">
        <NavList>…</NavList>
      </Layout.NavBar>
      <Layout.Content>
        <Outlet />
        <Layout.Footer>© Acme</Layout.Footer>
      </Layout.Content>
    </Layout>
  );
}
```

- **Put it at the route level**: the header and the navbar stay mounted while the pages change
  under them. A layout per page works too, and its panels keep their state between pages (it's
  in the store under `blLayId`).
- **Write the header first.** The content and the panels after it read its position from the
  CSS (`~`), to start below it.
- **The window scrolls**, not the content: anchors, scroll restoration and a phone's collapsing
  toolbars keep working. The header and the panels stick.
- **Keyboard**: the first Tab stop is a skip link to the content (`blLaySkipLinkLabel`, in your
  language; `null` for none).

### Parts

| Part             | Renders                               | Notes                                                                                         |
| ---------------- | ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `Layout`         | `div.ms-block-layout`                 | the grid; the panels' modes, the skip link                                                    |
| `Layout.Header`  | `header` (`div` when nested)          | one row, `--ms-block-layout-header-height` tall                                               |
| `Layout.NavBar`  | `nav` (`blLayAs`)                     | inline start; name it with `aria-label` (also its name as a dialog)                           |
| `Layout.Content` | `main` (`div` when nested), `blLayAs` | the page; the skip link moves the focus here                                                  |
| `Layout.Footer`  | `footer` (`blLayAs`)                  | the content's last child: at its end; the layout's child: a full-width row below everything   |
| `Layout.Aside`   | `aside` (`blLayAs`)                   | inline end: details, filters, help                                                            |
| `Layout.Toggle`  | an icon `Button`                      | shows / hides a panel (`blLayPanel`: `navBar` default · `aside`); `children` replace the icon |
| `Layout.Label`   | `span`                                | text a `rail` hides (still announced): an item's label beside its icon                        |

### Panels: push or overlay

Each panel has a mode per breakpoint:

| Mode      | The panel                                                                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `push`    | sits beside the content, in its own column, stuck below the header. Collapsed, it takes no room (`hide`), turns into a rail of icons (`rail`), or can't (`none`)    |
| `overlay` | slides in over the content from its edge, as a modal dialog: the backdrop, Escape, the focus trap and the scroll lock of every overlay; a click on a link closes it |

| Prop                     | Default                           |
| ------------------------ | --------------------------------- |
| `blLayNavBarMode`        | `{ base: 'overlay', lg: 'push' }` |
| `blLayAsideMode`         | `{ base: 'overlay', xl: 'push' }` |
| `blLayNavBarCollapsible` | `hide` (· `rail` · `none`)        |
| `blLayAsideCollapsible`  | `hide`                            |
| `blLayDefaultCollapsed`  | none, e.g. `['aside']`            |

The CSS decides the mode at each width; the panel reads it and keeps it in the state
(`useLayout().navBar.mode`). Growing from `overlay` into `push` closes an open panel.

A rail shows icons only: wrap each item's text in `Layout.Label`.

```tsx
<Layout blLayNavBarCollapsible="rail">
  …
  <Layout.NavBar aria-label="Main">
    <NavList>
      <NavList.Item>
        <NavList.Link navAs={NavLink} to="/apps" navIconStart={<AppsIcon />}>
          <Layout.Label>Apps</Layout.Label>
        </NavList.Link>
      </NavList.Item>
    </NavList>
  </Layout.NavBar>
</Layout>
```

`blLayIsNavBarFullHeight` runs the navbar the whole height of the page, the header beside it
(above the content only).

### The header

| Prop                    | Options                                                                                   | Default  |
| ----------------------- | ----------------------------------------------------------------------------------------- | -------- |
| `blLayPosition`         | `sticky` stays on top · `fixed` the page runs under it · `static`                         | `sticky` |
| `blLayVariant`          | `solid` · `transparent` · `frosted` (translucent, blurs the page) · `elevated` (a shadow) | `solid`  |
| `blLayScrolledVariant`  | its look once the page has scrolled                                                       |          |
| `blLayIsHiddenOnScroll` | slides away while the page scrolls down, back on the way up                               |          |

A landing page's hero under a header that turns frosted on scroll:

```tsx
<Layout.Header blLayPosition="fixed" blLayVariant="transparent" blLayScrolledVariant="frosted">
```

The scroll sets `data-scrolled` / `data-hidden` on the element directly, so scrolling never
re-renders the app. A sticky or fixed header keeps in-page anchors below it
(`--ms-scroll-offset`), unless the app sets that offset itself.

### `useLayout()`

The panels' state and what changes it, for a button anywhere on the page — even outside the
layout (it reaches `blLayId="main"`, the outermost layout's, by default):

```tsx
import { useLayout } from '@mainset/react/blocks';

function FiltersButton() {
  const { aside } = useLayout();

  return (
    <Button onClick={aside.toggle} aria-expanded={aside.isExpanded}>
      Filters
    </Button>
  );
}
```

| Of `navBar` / `aside`             | What                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| `mode`                            | `push` · `overlay`; `null` until measured (on the server) or with no such panel          |
| `isExpanded`                      | showing in full in its mode: open (`overlay`) or not collapsed (`push`)                  |
| `open()` · `close()` · `toggle()` | in its current mode: opens / closes an `overlay` panel, expands / collapses a `push` one |
| `isCollapsed`, `setIsCollapsed()` | the `push` state                                                                         |
| `isOpen`, `setIsOpen()`           | the `overlay` state                                                                      |

To start collapsed without a flash, the server must know: read the person's choice (a cookie)
and pass `blLayDefaultCollapsed`.

### Nested layouts

A `Layout` inside another one's content (a settings area with its own side menu) is nested:
it takes its own content's height, renders `div`s instead of landmarks, has no skip link, and
its state is dropped with it. Give it a `blLayId` to keep its state between mounts. Its `push`
panels stick below the outer layout's header while that header is on screen.

### Customizing

The sizes are tokens, on `:root` or any ancestor:

| Token                                                                                                         | Default                                              |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `--ms-block-layout-header-height`                                                                             | `4rem`                                               |
| `--ms-block-layout-navbar-width`                                                                              | `16rem`                                              |
| `--ms-block-layout-aside-width`                                                                               | `20rem`                                              |
| `--ms-block-layout-rail-width`                                                                                | `4rem`                                               |
| `--ms-block-layout-overlay-gutter`                                                                            | `3.5rem`, the room an overlay panel leaves beside it |
| `--ms-block-layout-header-background`, `--ms-block-layout-panel-background`, `--ms-block-layout-border-color` | the page's surface and lines                         |

The classes, the tokens and the markup without React: [ui-core blocks](../../ui-core/docs/blocks.md).
