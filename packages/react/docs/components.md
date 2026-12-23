# Components

Every component renders [`@mainset/ui-core`](../../ui-core/docs/elements.md) classes and adds
behaviour. For customizing the looks (tokens, tones, dark mode), see [Theming in React](./theming.md).

## Conventions

- **Prefixed props.** Each component family has a prefix (`btn*`, `srf*`, `spc*`, `flx*`,
  `lay*`, `grd*`, `ctn*`, `txt*`, `lnk*`, `ctl*`, `fld*`, `anm*`, `hvr*`…), so props are easy to grep and never
  collide with HTML attributes.
- **`*As` picks the tag**: `btnAs`, `srfAs`, `boxAs`, `stkAs`, `flxAs`, `grdAs`, `secAs`,
  `ctnAs`, `spcAs`, `txtAs`, `lnkAs`, `vhAs`, `hAs`, `alrtAs`, `mnuAs`, `anmAs`. Each allows only the tags that make sense
  for the component. `btnAs`, `srfAs` and `lnkAs` also take a component, e.g. a router link,
  whose props are then type-checked:

  ```tsx
  <Button btnAs={RouterLink} to="/pricing" srfVariant="solid">
    See pricing
  </Button>
  ```

- **Responsive props** take a per-breakpoint object: `layGapSize={{ base: 'sm', md: 'lg' }}`.
  Only layout props and `txtSize` are responsive, never colors or control sizes.
- **`ref`** is a regular prop (React 19) and reaches the rendered element.
- **Forms are uncontrolled**: native inputs with `name` / `defaultValue`. Read them on submit
  (`FormData`) or with `useFormHandler`.

Where things live:

| Import                        | Holds                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@mainset/react/elements`     | one ui-core element each                                                                                                                                                       |
| `@mainset/react/components`   | UI you place on a page, built from elements; may keep its own UI state (open, selected, loaded, copied)                                                                        |
| `@mainset/react/blocks`       | whole compositions with their structure defined, their state in the provider: `Layout` ([Blocks](./blocks.md))                                                                 |
| `@mainset/react/containers`   | the provider, mounted once at the root: `MainSetProvider`, its store and hooks (`useMainSetState`, `useOverlay`, `useTheme`, `useToast`, `useSession` …) ([State](./state.md)) |
| `@mainset/react/hooks`        | hooks with no markup                                                                                                                                                           |
| `@mainset/react/react-router` | what needs React Router (an optional peer): `SecureRoute`, `useReturnTo()` — see [Sessions](./session.md)                                                                      |

In the source, `components/` has two folders: `stateless/` (elements combined; may use `useId`,
refs and `cloneElement`, but no state, effects or provider context) and `stateful/` (its own state,
effects, timers or DOM side effects, or the provider's context). Both export from
`@mainset/react/components`, so a component that moves between them keeps its import.

## Layout (`elements`)

| Component                      | Props                                                                                            | Notes                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `Box`                          | `boxAs`, spacing, `bgColor`, `brd*`                                                              | the base primitive                                    |
| `Stack` / `HStack` / `Cluster` | `stkAs`, `flx*`, `lay*`, spacing                                                                 | column / centered row / wrapping row, gap `base`      |
| `Flex`, `Flex.Item`            | `flxAs`, `flx*`, `lay*`                                                                          | raw flexbox                                           |
| `Grid`, `Grid.Item`            | `grdAs`, `grdColumns`, `grdAutoFlow`, `lay*`; item `grdColSpan`, `grdIsFullRow`                  | auto-fit columns by default                           |
| `Container`                    | `ctnAs`, `ctnSize` (default `xl`), `ctnIsGutterless`, spacing                                    | centered max width + gutters                          |
| `Section`                      | `secAs`, `secMaxWidth`, `bgColor`                                                                | a page band                                           |
| `Spacing`                      | `spcAs`, spacing                                                                                 | spacing only                                          |
| `AspectRatio`                  | `aspRatio` (`1-1` … `16-9` default … `21-9`), `aspFit` (`cover` · `contain`), `brd*`             | media that keeps its shape while it loads             |
| `Hr`                           | `hrColor` (any tone, or `subtle` · `default` · `strong`; default `base`), `hrDirection`, spacing | a 1px line; between page sections: `hrColor="subtle"` |
| `ListBasic`                    | `lstStyle` (`unstyled` default · `unordered` · `ordered`), `lstDirection`                        | bullets / numbers in the tone, items stacked          |
| `ListBasic.Item`               | `lstIcon`                                                                                        | a row with a leading icon on its first line           |

`flxDisplay` / `grdDisplay` take `none`, to show a block from a breakpoint up
(`flxDisplay={{ base: 'none', lg: 'flex' }}`) or hide it. Lay a page out with wrappers rather
than spacing on every side of one element: `Section` (vertical rhythm) > `Container` (side
gutters) > `Stack` (the gap between children).

```tsx
<Section secAs="footer" bgColor="sunken">
  <Container spcType="pv" spcScale="section" spcSize={{ base: 'xs', md: 'lg' }}>
    <Stack
      flxDirection={{ base: 'column', md: 'row' }}
      layJustify="space-between"
    >
      …
    </Stack>
  </Container>
</Section>
```

## Typography (`elements`)

| Component     | Props                                                                                                                         | Notes                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `Heading`     | `hAs` (`h1`–`h6`, default `h1`), `txt*`                                                                                       | the level sets a default size; `txtSize` overrides it |
| `TextSection` | `txtAs` (span, p, small, strong, code…), `txt*`, spacing                                                                      | not `Text`: that name is the DOM's `Text` node global |
| `Paragraph`   | `txt*`, spacing                                                                                                               | a `<p>`                                               |
| `Link`        | `lnkAs` (`"button"`: an action that reads like a link, `type="button"`), `lnkUnderline` (`always` · `hover` · `none`), `txt*` | current tone's text color                             |
| `Code`        | `<code>` props                                                                                                                | a code span in running text (`ms-code`)               |
| `KeyboardKey` | `<kbd>` props                                                                                                                 | a key or a shortcut (`ms-keyboard-key`), one per key  |
| `Prose`       | `prsAs` (`div` · `article` · `section`)                                                                                       | rich text without classes: markdown, CMS (`ms-prose`) |

```tsx
<Heading hAs="h1" txtSize="lg">Settings</Heading> {/* the page's h1, toolbar-sized */}
```

`txt*` props (on `Heading`, `TextSection`, `Paragraph`, `Link`): `txtSize` (`xxs`–`xxl`, fluid
`display-sm` / `display-base` / `display-lg` for headlines; responsive: `{ base: 'base', md: 'lg' }`), `txtWeight` (`normal` `medium`
`semibold` `bold`…), `txtLeading` (`tight` · `relaxed`), `txtWrap` (`balance` · `pretty` ·
`nowrap`), `txtVariant` (`overline`: the label above a heading · `lead`: the intro under it · `data`: mono, tabular digits for versions, sizes, scores),
`txtColor` (any tone, or `subtle` for captions), `txtColorHover`, `txtAlign`, `txtFamily`,
`txtTransform`, `txtIsTruncated`, `txtIsReadableWidth` (a paragraph at most ~70 characters wide). See [ui-core Text](../../ui-core/docs/elements.md#text).

```tsx
<TextSection txtAs="p" txtVariant="overline" txtColor="primary">Products</TextSection>
<Heading hAs="h2" txtSize="display-sm" txtWrap="balance">Find any document</Heading>
<TextSection txtAs="p" txtVariant="lead" txtColor="muted" txtWrap="pretty">…</TextSection>
```

```tsx
<TextSection txtAs="p">Run <Code>pnpm build</Code>, or press <KeyboardKey>⌘K</KeyboardKey>.</TextSection>
<Prose prsAs="article" dangerouslySetInnerHTML={{ __html: markdownHtml }} />
```

`Prose` styles headings, lists, quotes, inline code, keys and links of markup you don't write
(class-less elements only, so a component inside keeps its own look); its text blocks stop at
about 70 characters per line, tables and code keep the full width. See
[ui-core Prose](../../ui-core/docs/elements.md#prose).

## Actions (`components` / `elements`)

| Component     | Props                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`      | `btnAs`, `btnSize`, `btnIsPending` (`aria-busy`), `btnIsDisabled`, `btnIconStart`, `btnIconEnd`, `srfTheme`, `srfVariant`, `srfHover`, `hvr*` |
| `ButtonBasic` | the same, unsized (no control height / padding)                                                                                               |
| `CloseButton` | an icon button (×), `aria-label` "Close" by default; `children` replace the icon                                                              |

A `Button` without a `srfVariant` is plain: a light fill, a hairline, dark text. It's the one to
reach for; `srfVariant="solid"` marks the main action, one per view. `srfTheme="error"` on a plain
button colors its text, for a delete that isn't the main action.

`btnIsIcon` makes any `Button` a square for an icon alone, with no fill or edge until it's pointed
at; give it an `aria-label`.
`btnIconStart` / `btnIconEnd` put an icon before / after the label, sized to the text.

```tsx
<Button
  btnAs={RouterLink}
  to="/docninja"
  srfVariant="solid"
  brdRadius="pill"
  hvrIsGroup
  btnIconEnd={
    <ArrowRight
      aria-hidden
      className={hoverRecipe({ hvrEffect: 'nudge-end' })}
    />
  }
>
  Explore DocNinja
</Button>
```

## Forms

| Component                       | From         | Props                                                                                                                                                                                 |
| ------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Input`                         | `elements`   | `ctlSize`, `type` (text-like types), native attributes                                                                                                                                |
| `Textarea`                      | `elements`   | `ctlSize`, `rows` (default 3)                                                                                                                                                         |
| `Select`                        | `elements`   | `ctlSize`, `<option>` children; `className` on the select                                                                                                                             |
| `Checkbox` / `Radio` / `Switch` | `elements`   | native attributes; `children` become the label; `Checkbox` also `chkIsIndeterminate`                                                                                                  |
| `Label`                         | `elements`   | `lblIsRequired`                                                                                                                                                                       |
| `Field`                         | `components` | `fldLabel`, `fldHint`, `fldError`, `fldIsRequired`, `fldControlId`; one control as child                                                                                              |
| `SegmentedControl`              | `components` | `sgcOptions` (`value`, `label`, `ariaLabel` for an icon-only option, `isDisabled`), `sgcValue` (`null`: none yet), `sgcOnChange` (controlled), `sgcName`, `sgcSize`, `sgcIsFullWidth` |
| `Slider`                        | `elements`   | `value` (controlled), `min` (0), `max` (100), `onChange`, native range attributes                                                                                                     |

`Field` gives its control the `id`, `aria-describedby` (hint + error), `aria-invalid` and
`required`; the control stays uncontrolled:

```tsx
import { Field } from '@mainset/react/components';
import {
  Button,
  Checkbox,
  Input,
  Select,
  Stack,
} from '@mainset/react/elements';
import { useFormHandler } from '@mainset/react/hooks';

type SignupValues = { email: string; plan: string; news: boolean };

function SignupForm({
  onSignup,
}: {
  onSignup: (values: SignupValues) => void;
}) {
  const [values, { handleInputChange }] = useFormHandler<SignupValues>({
    email: '',
    plan: 'free',
    news: false,
  });

  return (
    <Stack
      stkAs="form"
      onSubmit={(event) => {
        event.preventDefault();
        onSignup(values);
      }}
    >
      <Field fldLabel="Email" fldHint="We never share it" fldIsRequired>
        <Input
          name="email"
          type="email"
          autoComplete="email"
          onChange={handleInputChange}
        />
      </Field>
      <Field fldLabel="Plan">
        <Select name="plan" defaultValue="free" onChange={handleInputChange}>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </Select>
      </Field>
      <Checkbox name="news" onChange={handleInputChange}>
        Send me product news
      </Checkbox>
      <Button type="submit" srfVariant="solid">
        Sign up
      </Button>
    </Stack>
  );
}
```

`useFormHandler` stores `checked` for checkboxes and switches, `value` for everything else, and
supports nested names (`address.city`, `items[0].name`).

Every control follows the `dir` of its section: `<Box boxAs="section" dir="rtl">` mirrors the
fields, switches and labels inside, on an LTR page too.

Checked colors follow the tone: `<Box className={toneRecipe('success')}>` around a group, or
`ms-tone-*` on any ancestor.

### Segmented control and slider

Both are controlled: the value lives with you, they draw it and report changes. Neither keeps
state of its own.

```tsx
import { SegmentedControl } from '@mainset/react/components';
import { Slider } from '@mainset/react/elements';

type Accent = 'violet' | 'orange';

function KitControls() {
  const [accent, setAccent] = React.useState<Accent>('violet');
  const [radius, setRadius] = React.useState(8);

  return (
    <>
      <SegmentedControl<Accent>
        aria-label="Accent"
        sgcOptions={[
          { value: 'violet', label: 'Violet' },
          { value: 'orange', label: 'Orange' },
        ]}
        sgcValue={accent}
        sgcOnChange={setAccent}
      />
      <Slider
        aria-label="Corner radius"
        min={2}
        max={16}
        value={radius}
        onChange={(event) => setRadius(event.target.valueAsNumber)}
      />
    </>
  );
}
```

- `SegmentedControl` is a `radiogroup` of native radios: arrow keys move the choice (mirrored in
  RTL), Tab enters the group once, and inside a form it submits as `sgcName`. It is as tall as a
  `Button` of the same size, so it lines up in toolbars.
- `Slider` is a native range input. Its fill is drawn from `value` and grows from the inline
  start, so it follows the section's direction.

## Feedback and accessibility

`Alert` is in `components`; everything else here in `elements`.

| Component                       | Props                                                                                                                                             | Notes                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `Alert`                         | `srfTheme` (default `info`), `srfVariant` (default `soft`), `alrtTitle`, `alrtIcon`, `alrtActions`, `alrtOnDismiss`, `alrtDismissLabel`, `alrtAs` | `role="alert"` for `error` / `warning`, `status` otherwise                |
| `Spinner`                       | `spnSize`, `spnLabel` (default "Loading")                                                                                                         | `role="status"`; in the current text color                                |
| `VisuallyHidden`                | `vhAs`, `vhIsFocusable`                                                                                                                           | `vhIsFocusable` for skip links                                            |
| `Badge`, `CardBasic`, `Surface` | `srf*`, `bgColor`, `brd*`, `hvr*`; `Badge` `bdgSize` (`sm` · `base`); `CardBasic` `crdIsFlush`, `crdIsInteractive`                                | tone × variant containers, neutral without a variant; `Badge` is a `span` |
| `IconTile`                      | `ictVariant` (`outlined` default · `soft` · `solid`), `ictShape` (`square` · `circle`), `ictSize` (`sm` · `base` · `lg`), `ictTheme`              | an icon on a small tile, decorative (`aria-hidden`)                       |

```tsx
<VisuallyHidden vhAs="a" href="#main" vhIsFocusable>
  Skip to content
</VisuallyHidden>
```

```tsx
<Alert
  srfTheme="warning"
  alrtTitle="Payment failed"
  alrtActions={<Button btnSize="sm">Retry</Button>}
>
  Your card was declined.
</Alert>
```

An `Alert` has the icon of its tone; `alrtIcon` replaces it, `alrtIcon={null}` leaves it out.

### Cards

`CardBasic` is a card out of the box (`ms-card`): surface background, a subtle hairline, card
radius and padding, no props needed. `crdIsFlush` drops the padding for a table, an accordion or
rows that reach the edges; an `Accordion` in it keeps its text at the card's padding, and the
card's border closes its last row. `srfTheme` + `srfVariant` paint a toned card instead.

```tsx
<CardBasic>
  <Heading hAs="h3" txtSize="base">Works offline</Heading>
</CardBasic>

<CardBasic crdIsFlush>
  <Accordion>…</Accordion>
</CardBasic>
```

### Interactive cards

`crdIsInteractive` makes the whole card the click target of one `<Link lnkIsStretched>` inside
it (its title): a screen reader reads that link once, by its own text, and the focus ring goes
around the card. The card is a hover group too: `hvrEffect` on it lifts it, on an icon inside
nudges the icon.

```tsx
<CardBasic srfHover="border" crdIsInteractive hvrEffect="lift">
  <IconTile>
    <Search />
  </IconTile>
  <Heading hAs="h3" txtSize="lg">
    <Link
      lnkAs={RouterLink}
      to="/docninja"
      lnkIsStretched
      lnkUnderline="none"
      txtColor="base"
    >
      DocNinja
    </Link>
  </Heading>
  <TextSection txtAs="p" txtColor="muted">
    Offline search through your documents.
  </TextSection>
</CardBasic>
```

## Motion

### Hover effects (`hvr*`)

On `Box`, `Stack`, `TextSection`, `Link`, `Surface`, `CardBasic`, `Badge`, `Button`: `hvrEffect`
(`lift` · `zoom` · `nudge-end` · `nudge-up-end`) and `hvrIsGroup` (hovering it, or focusing it
with the keyboard, plays its descendants' effects). Motion only, for pointers that can hover,
never under `prefers-reduced-motion`. For an icon from an icon library, use
`hoverRecipe({ hvrEffect })` from `@mainset/ui-core` as its `className`.

### Animate (`components`)

CSS entrance and exit animations. `anmFade` (default on), `anmSlide` (`up` · `down`),
`anmZoom` (`in` · `out`), `anmDuration` (`fast` … `slower` default … `slowest`), `anmDelay` (ms),
`anmAs`. Only `opacity` and `transform` move; `prefers-reduced-motion` shows it at once.

| Trigger                        | Plays                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| `anmTrigger="mount"` (default) | from the first paint, in CSS alone: server-rendered HTML animates before hydration          |
| `anmTrigger="visible"`         | when it scrolls into view; what's on screen at load is simply shown, SSR HTML stays visible |
| `anmIsIn` (controlled)         | the entrance on `true`, the exit on `false`; `anmIsUnmountedOnExit`, `anmOnExited`          |

```tsx
<Animate anmSlide="up" anmFade={false}>{/* the page's largest text: no fade (LCP) */}
  <Heading hAs="h1" txtSize="display-base">Software users love</Heading>
</Animate>

<Stack stkAs="ul">
  {features.map((feature, index) => (
    <Animate key={feature.id} anmAs="li" anmTrigger="visible" anmSlide="up" anmDelay={index * 80}>
      …
    </Animate>
  ))}
</Stack>
```

## Overlays (`components`)

They need the `MainSetProvider`: it keeps the stack of open overlays, the backdrop and the
toasts, so any of them can be opened from any place of the app.

### Dialog and Drawer

Modal: focus trapped while on top and given back to the trigger on close, Escape and a
backdrop click close the top one only, the page doesn't scroll behind them.

Open one by id from anywhere, or control it:

```tsx
import { Button, Dialog } from '@mainset/react/components';
import { useOverlay } from '@mainset/react/containers';

function DeleteProject({ onDelete }: { onDelete: () => void }) {
  const deleteDialog = useOverlay('delete-project');

  return (
    <>
      <Button onClick={deleteDialog.open}>Delete project</Button>

      <Dialog dlgId="delete-project" dlgRole="alertdialog" dlgSize="sm">
        <Dialog.Header>
          <Dialog.Title>Delete the project?</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>It can’t be undone.</Dialog.Body>
        <Dialog.Footer>
          <Button onClick={deleteDialog.close}>Cancel</Button>
          <Button srfTheme="error" srfVariant="solid" onClick={onDelete}>
            Delete
          </Button>
        </Dialog.Footer>
      </Dialog>
    </>
  );
}
```

| Prop                                | Dialog                                                                  | Drawer                                                       |
| ----------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| id to open it with `useOverlay(id)` | `dlgId`                                                                 | `drwId`                                                      |
| controlled                          | `dlgIsOpen`, `dlgOnOpenChange`                                          | `drwIsOpen`, `drwOnOpenChange`                               |
| size                                | `dlgSize` (`xs`–`xl`, `full`)                                           | `drwSize` (its depth)                                        |
| where                               | centered                                                                | `drwPlacement`: `start` · `end` (default) · `top` · `bottom` |
| role                                | `dlgRole`: `dialog` · `alertdialog` (a backdrop click doesn't close it) | `dialog`                                                     |
| `*IsBackdropDismissable`            | default `true` (`false` for `alertdialog`)                              | default `true`                                               |

- Parts: `Header`, `Title` (names the dialog; `hAs`, default `h2`), `CloseButton`, `Body`,
  `Footer`, the same on `Drawer`. Without a `Title`, give it an `aria-label`.
- A dialog with fields: wrap the parts in `Dialog.Form` (a `<form>` that keeps their layout), so
  the submit button in the footer and Enter in a field both submit it.
- `useDialog().dismiss()` closes the one it's rendered in; `useOverlay(id)` gives
  `{ isOpen, open, close, toggle }`; outside a component, the store has the same
  (`store.overlay.open(id)`, [State](./state.md)).
- The initial focus goes to an element with `autoFocus` / `data-autofocus`, else the first
  focusable one.
- `start` / `end` follow `dir`: a drawer at `end` opens on the left in an RTL section.

### Confirm dialog

A destructive action, asked once more: an `alertdialog` whose confirm button is in the error
tone. For the worst actions, `cfmTypeToConfirm` asks to type a name first. It's controlled: open
it, run the action on `cfmOnConfirm`, close it when the action is done.

```tsx
<ConfirmDialog
  cfmIsOpen={isDeleting}
  cfmTitle="Delete the project?"
  cfmConfirmLabel="Delete"
  cfmTypeToConfirm={project.name}
  cfmIsPending={isPending}
  cfmError={error}
  cfmOnConfirm={deleteProject}
  cfmOnCancel={() => setIsDeleting(false)}
>
  Its deploys and data go with it. This can’t be undone.
</ConfirmDialog>
```

- **Labels:** `cfmCancelLabel` ("Cancel") and `cfmTypeToConfirmLabel` ("Type “…” to confirm"); pass
  translated ones.
- **The confirm button's tone:** `cfmTheme` (default `error`).
- **Pending** (`cfmIsPending`): the confirm button spins, and nothing closes the dialog, neither
  Cancel nor Escape.
- **Errors:** `cfmError` shows above the content.

### Popover

A non-modal panel next to its trigger, positioned by [Floating UI](https://floating-ui.com)
(it flips and shifts to stay on screen). It moves the focus inside; Escape closes it and returns
the focus; a press outside or Tab-ing away closes it too.

```tsx
<Popover popPlacement="bottom" popAlign="end">
  <Popover.Trigger>
    <Button>Filters</Button>
  </Popover.Trigger>
  <Popover.Content aria-label="Filters">…</Popover.Content>
</Popover>
```

Props: `popPlacement` (`top` · `bottom` · `start` · `end`), `popAlign` (`start` · `center` ·
`end`), `popIsOpen` + `popOnOpenChange`, `popDefaultIsOpen`. `Popper` (`elements`) is the
CSS-only variant: it shows on hover / focus-within, no script.

### Tooltip

```tsx
<Tooltip tipContent="Copy link">
  <Button btnIsIcon aria-label="Copy link">
    <CopyIcon />
  </Button>
</Tooltip>
```

On hover (after `tipDelay`, 400ms) and on keyboard focus; it stays while the pointer is over it,
Escape hides it (WCAG 1.4.13). It's the trigger's description (`aria-describedby`), so an icon
button still needs its `aria-label`. Props: `tipPlacement` (default `top`), `tipAlign`,
`tipDelay`, `tipIsDisabled`. Disabled buttons fire no pointer events: wrap them in a `span`.

### Copy button

```tsx
<CopyButton cpyText={secretKey} cpyLabel="Copy key" />
<CopyButton cpyText={secretKey} cpyLabel="Copy key" btnIsIcon btnSize="sm" />
```

Copies `cpyText` with the Clipboard API, then reads "Copied" for two seconds — on the button
and to screen readers (a polite `status` next to it). When the browser refuses (no secure
context, no permission) it reads "Copy failed" instead; it never throws. Props: `cpyText`,
`cpyLabel` ("Copy"), `cpyCopiedLabel` ("Copied"), `cpyFailedLabel` ("Copy failed"),
`cpyOnCopy(isCopied)`, and the `Button` props; with `btnIsIcon` the label becomes its
`aria-label`. The logic alone is `useCopyToClipboard()` (`hooks`):
`const { copy, status } = useCopyToClipboard({ resetAfterMs })` — `copy(text)` resolves to
whether it worked, `status` is `idle` · `copied` · `failed`.

### Copy field

A value to paste elsewhere (an id, a URL, a command), labelled like a `Field`: a read-only input
with an icon `CopyButton` beside it. Focusing the input selects the whole value.

```tsx
<CopyField
  cpfLabel="App id"
  cpfValue={app.id}
  cpfHint="The workflow publishes releases for this app"
  cpyLabel="Copy the app id"
/>
```

Props: `cpfLabel`, `cpfValue`, `cpfHint` (it describes the input), and the copy button's
`cpyLabel` (its `aria-label`, "Copy"), `cpyCopiedLabel`, `cpyFailedLabel` and `cpyOnCopy`.

### Secret value

A secret shown on request, never longer than it has to be (an API key, a password): masked until
the person reveals it, then shown as text with a copy button and a visible countdown, and hidden
again by itself.

```tsx
<SecretValue
  key={secret.version}
  scvLabel={secret.name}
  scvOnReveal={() => api.revealSecret(secret.name)}
  scvOnRevealError={showError}
  scvTimerLabel={(seconds) => t('secrets.hidesIn', { count: seconds })}
/>
```

`scvOnReveal` fetches the value when the person clicks "Reveal" (an API call, a step-up dialog
on the way); without it there is no reveal button, for a value nobody can see again. The value
stays for `scvHideAfterSeconds` (30), counted by the clock, so a throttled background tab still
hides it in time; "Hide" hides it sooner. Hiding drops it from state, not just from view, and a
value that arrives after the person hid it (or left the page) is dropped too.

- **Never in an attribute:** the value is a text node only — no `title`, no input `value`, no
  `data-*` — and the mask has one length whatever the value's.
- **Screen readers:** the group is named by `scvLabel`; the mask reads `scvHiddenLabel`
  ("Hidden"); the time left is a `timer`, announced once when the value appears (a polite
  `status`), and "Hidden" when it goes, not every second. When the copy button leaves with the
  value, the focus moves to the reveal button.
- **A new version:** give it a `key` of the secret's version, so a replaced value can't show the
  old one.

Props: `scvLabel`, `scvOnReveal`, `scvHideAfterSeconds`, `scvRevealLabel` ("Reveal"),
`scvHideLabel` ("Hide"), `scvHiddenLabel` ("Hidden"), `scvTimerLabel(seconds)` ("Hides in N s"),
`scvOnRevealError(error)` (without it the error is thrown), `scvOnHide`, and the copy button's
`cpyLabel` ("Copy"), `cpyCopiedLabel`, `cpyFailedLabel`, `cpyOnCopy`.

### Recovery codes

Codes to keep somewhere safe, shown once (recovery codes, backup codes): a numbered mono grid
(`ms-code-list`) with "Copy all" and "Download".

```tsx
<RecoveryCodes
  rccCodes={codes}
  rccFileName="mainset-recovery-codes.txt"
  rccFileIntro={`mainset recovery codes for ${email}. Each works once.`}
/>
```

"Copy all" copies one code per line; "Download" saves a `.txt` made in the page (a `Blob`, its
URL released right after), so the codes never go to a server or a URL anyone else can open.
Props: `rccCodes`, `rccLabel` (the list's name, "Recovery codes"), `rccFileName`
("recovery-codes.txt"), `rccFileIntro` (lines above the codes in the file), `rccDownloadLabel`
("Download"), `rccOnDownload`, the copy button's `cpyLabel` ("Copy all"), `cpyCopiedLabel`,
`cpyFailedLabel` and `cpyOnCopy`.

### Menu

```tsx
<Menu>
  <Menu.Trigger>
    <Button>Actions</Button>
  </Menu.Trigger>
  <Menu.List>
    <Menu.Item mnuOnSelect={rename}>Rename</Menu.Item>
    <Menu.Item mnuAs="a" href="/export">
      Export
    </Menu.Item>
    <Menu.Separator />
    <Menu.Group mnuLabel="Danger zone">
      <Menu.Item mnuTone="error" mnuOnSelect={remove}>
        Delete
      </Menu.Item>
    </Menu.Group>
  </Menu.List>
</Menu>
```

Keyboard (WAI-ARIA menu button): Enter / Space / ↓ on the trigger open it on the first item, ↑
on the last; ↑ / ↓ / Home / End move; typing jumps to an item by its first letters; Enter /
Space / a click select and close it, returning the focus; Escape closes it; Tab closes it and
moves on. `mnuIsDisabled` items stay focusable but do nothing. Props: `mnuPlacement`,
`mnuAlign`, `mnuIsOpen` + `mnuOnOpenChange`.

A single choice is a `Menu.RadioGroup` (`mnuValue`, `mnuOnValueChange`, optional `mnuLabel`) of
`Menu.RadioItem`s (`mnuValue`): the checked one shows a check mark and gets the focus when the
menu opens; selecting one checks it and closes the menu.

```tsx
<Menu mnuAlign="end">
  <Menu.Trigger>
    <Button srfVariant="ghost">EN</Button>
  </Menu.Trigger>
  <Menu.List aria-label="Language">
    <Menu.RadioGroup mnuValue={locale} mnuOnValueChange={changeLanguage}>
      <Menu.RadioItem mnuValue="en" lang="en">
        English
      </Menu.RadioItem>
      <Menu.RadioItem mnuValue="uk" lang="uk">
        Українська
      </Menu.RadioItem>
    </Menu.RadioGroup>
  </Menu.List>
</Menu>
```

### Toasts

`useToast` (`containers`) reaches the toasts the `MainSetProvider` renders:

```tsx
const { toast } = useToast();

toast({ tstTitle: 'Saved', srfTheme: 'success' });
toast({
  tstTitle: 'Message archived',
  tstAction: { label: 'Undo', onClick: unarchive },
});
```

| Option           | Default                                                             |
| ---------------- | ------------------------------------------------------------------- |
| `tstTitle`       | required                                                            |
| `tstDescription` |                                                                     |
| `srfTheme`       | `base`; `error` is announced assertively                            |
| `srfVariant`     | `soft`                                                              |
| `tstDuration`    | 5000ms, paused while hovered or focused; `Infinity` until dismissed |
| `tstAction`      | `{ label, onClick }`, also dismisses                                |
| `tstId`          | the same id shows it again in place ("Saving…" → "Saved")           |

`toast()` returns the id, `dismissToast(id)` closes it. At most 5 are shown. Name the list in
your language with `<MainSetProvider toastRegionLabel="Сповіщення">`. Outside React (an API
client's error handler), `store.toast.show({ … })` on a store you made
([State](./state.md#outside-react)) does the same.

## Disclosure (`components`)

### Tabs

```tsx
<Tabs tbsDefaultId="profile">
  <Tabs.List aria-label="Account">
    <Tabs.Trigger tbsId="profile">Profile</Tabs.Trigger>
    <Tabs.Trigger tbsId="billing">Billing</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content tbsId="profile">…</Tabs.Content>
  <Tabs.Content tbsId="billing">…</Tabs.Content>
</Tabs>
```

← / → move between tabs (mirrored in an RTL section), Home / End jump; only the selected tab
is in the Tab order. Props: `tbsOrientation` (`vertical`: ↑ / ↓), `tbsActivation` (`auto`
selects on arrow keys; `manual` waits for Enter / Space), `tbsControllerId` +
`tbsOnBtnTabChangeClick` (controlled).

### Accordion

```tsx
<Accordion accDefaultOpenIds={['shipping']}>
  <Accordion.Item accId="shipping">
    <Accordion.Trigger>Shipping</Accordion.Trigger>
    <Accordion.Panel>Free over 50 €.</Accordion.Panel>
  </Accordion.Item>
  <Accordion.Item accId="returns">
    <Accordion.Trigger>Returns</Accordion.Trigger>
    <Accordion.Panel>30 days.</Accordion.Panel>
  </Accordion.Item>
</Accordion>
```

Props: `accType` (`single` default · `multiple`), `accIsCollapsible` (single: whether all can
close, default `true`), `accHeadingAs` (the triggers' heading level, default `h3`, to fit the
page outline), `accOpenIds` + `accOnOpenChange` (controlled); item `accIsDisabled`. Panels open
and close with a height animation; collapsed ones stay in the DOM (`inert`, hidden from
assistive tech). ↑ / ↓ / Home / End move between triggers.

### Disclosure

```tsx
<Disclosure dscSummary="Shipping">Free over 50 €.</Disclosure>
```

A native `<details>` in the disclosure look: opens and closes without script (static pages,
before hydration). Props: `dscSummary` (always shown, opens and closes the rest),
`dscSummaryProps`; `open` / `onToggle` are the element's own. For sections that open one at a
time, or a height animation, use `Accordion`.

## Data display

`Table`, `Skeleton` and `Progress` are in `elements`; `Avatar`, `AvatarGroup`, `UsageMeter`, `Stat`,
`Timeline`, `DnsRecords` and `HtmlPreview` in `components`.

### Table

```tsx
<Table tblIsHoverable tblSize="sm" aria-label="Invoices">
  <Table.Head>
    <Table.Row>
      <Table.SortableHeaderCell
        tblSortDirection={sort.column === 'id' ? sort.direction : null}
        tblOnSort={() => sortBy('id')}
      >
        Invoice
      </Table.SortableHeaderCell>
      <Table.HeaderCell tblAlign="end">Amount</Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    {rows.map((row) => (
      <Table.Row key={row.id} tblIsSelected={row.id === selectedId}>
        <Table.HeaderCell scope="row">{row.id}</Table.HeaderCell>
        <Table.Cell tblAlign="end">{row.amount}</Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>
```

Props: `tblSize` (`sm` · `base` · `lg`), `tblIsStriped`, `tblIsHoverable`, `tblIsBordered`,
`tblIsFramed` (a rounded frame, lines between rows only), `tblIsStickyHeader`, `tblWrapperProps` (the scrolling wrapper: a `style={{ maxBlockSize }}` for
the sticky header, `tabIndex={0}` + `role="region"` + `aria-label` so a keyboard can scroll it);
everything else goes to the `table`. A caption that only names the table for screen readers is
`<Table.Caption className="ms-visually-hidden">`, so it takes no room. Parts: `Caption`, `Head`, `Body`, `Foot`, `Row`
(`tblIsSelected`), `HeaderCell` (`scope="col"` by default) and `Cell` (`tblAlign`).
`SortableHeaderCell` takes `tblSortDirection` (`ascending` · `descending` · `null`) and
`tblOnSort`. The sort state and the sorting are yours: only the sorted column gets `aria-sort`.

### Avatar and AvatarGroup

```tsx
<Avatar avtSrc={user.photoUrl} avtName={user.name} avtSize="sm" />

<AvatarGroup aria-label="Members" avtSize="sm" avtMax={3}>
  {members.map((member) => (
    <Avatar key={member.id} avtName={member.name} avtSrc={member.photoUrl} />
  ))}
</AvatarGroup>
```

`Avatar`: `avtSrc`, `avtName` (its accessible name and the initials of the fallback; without
it the avatar is decorative), `avtSize`, `avtShape` (`circle` · `square`), `avtTone`,
`avtImgProps` (`srcSet`, `loading`…), `children` (a fallback instead of the initials). The
fallback shows while the picture loads and if it fails, including a failure before hydration.

`AvatarGroup`: `avtSize` / `avtShape` for every avatar that doesn't set its own, `avtMax` (the
rest are counted in a "+N" avatar), `avtGetMoreLabel` (default `` (count) => `${count} more` ``).

### Skeleton

```tsx
<div aria-busy={!user}>
  <Skeleton sklVariant="circle" sklIsLoading={!user}>
    <Avatar avtName={user?.name} />
  </Skeleton>
  <Skeleton sklVariant="text" sklLines={3} />
</div>
```

Props: `sklVariant` (`text` · `rect` default · `circle`), `sklLines` (several `text` lines, the
last one shorter), `sklIsLoading` (default `true`; `false` renders the children as they are).
With children, it takes their size. Size an empty `rect` with `style` or a class. Skeletons are
`aria-hidden`: put `aria-busy` on the loading region.

### Progress

```tsx
<Progress aria-label="Upload" prgValue={uploaded} prgMax={total} prgTone="success" />
<Progress aria-label="Loading results" />
```

Props: `prgValue` (unset / `null`: indeterminate), `prgMin` (0), `prgMax` (100),
`prgValueText` (read instead of the percentage, e.g. "3 of 8 files"), `prgSize` (`sm` · `base` ·
`lg`), `prgTone`. It's a `role="progressbar"`: give it a name.

### Usage meter

```tsx
<UsageMeter
  usmLabel="Recipients this month"
  usmValue={usage.recipients}
  usmLimit={plan.recipientLimit}
  usmUnit="recipients"
  usmLocale={i18n.language}
/>
<UsageMeter
  usmLabel="Storage"
  usmValue={usage.storageGb}
  usmFormatOptions={{ style: 'unit', unit: 'gigabyte' }}
/>
```

An amount used against a limit: the label, the amount ("1,234 / 5,000 recipients") and a bar
that turns `warning` from `usmWarningAt` (0.8 of the limit) and `error` from `usmErrorAt` (1).
It's a `role="meter"`, not a `progressbar` (a measurement in a range, not a task that finishes),
named by its label, with the amount as its `aria-valuetext`; over the limit its value stays at the
maximum and the text tells the real amount. Without `usmLimit` it's the amount alone: no bar, no
meter. Props: `usmLabel`, `usmValue`, `usmLimit`, `usmUnit`, `usmLocale` (give the page's
language, so the server and the browser write numbers alike), `usmFormatOptions`
(`Intl.NumberFormat` options), `usmWarningAt`, `usmErrorAt`, `usmTone` (the bar below the
warning), `usmGetValueText({ value, limit })` (the amount's words, for a language where
"value / limit unit" reads wrong).

### Stat

```tsx
<Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
  <CardBasic>
    <Stat
      sttLabel="Delivered"
      sttValue={stats.delivered}
      sttUnit="emails"
      sttHint="+4% on last week"
      sttHintTone="success"
      sttLocale={i18n.language}
    />
  </CardBasic>
  <CardBasic>
    <Stat
      sttLabel="Bounce rate"
      sttValue={stats.bounceRate}
      sttFormatOptions={{ style: 'percent', maximumFractionDigits: 1 }}
      sttHint="Last 30 days"
      sttLocale={i18n.language}
    />
  </CardBasic>
</Grid>
```

A labelled number for a dashboard: a `dl` of its own, so a screen reader reads "Delivered, 12,480
emails". Props: `sttLabel`, `sttValue` (a number is written with `sttLocale` and
`sttFormatOptions`; anything else is shown as it is), `sttUnit`, `sttHint` (a period, a change),
`sttHintTone` (colors the hint; its words still say whether it's good news).

### Timeline

```tsx
<Timeline aria-label="Delivery">
  {events.map((event) => (
    <Timeline.Item
      key={event.id}
      tmlTitle={event.title}
      tmlTone={event.tone}
      tmlTime={formatTime(event.at)}
      tmlDateTime={event.at}
    >
      {event.detail}
    </Timeline.Item>
  ))}
</Timeline>
```

Events one under the other, in order (a message's delivery, an audit log). `Timeline.Item`:
`tmlTitle` (what happened: the marker is decorative, so "Bounced", not only a red dot), `tmlTime`
(the time as shown), `tmlDateTime` (a string or a `Date`: the `datetime` of the `<time>`),
`tmlTone` (the marker's color: `success`, `warning`, `error`, `info`…; neutral without one), and
`children` (the detail under the title). Format the time once, on the server or in the browser,
not in both. For where someone is in a flow, use [Steps](#steps).

### DNS records

```tsx
<DnsRecords
  dnsRecords={domain.records}
  dnsGetStatusLabel={(status) => t(`dns.status.${status}`)}
/>
```

```ts
const records: DnsRecord[] = [
  {
    type: 'MX',
    name: 'send',
    value: 'feedback.mail.example.com',
    priority: 10,
    status: 'verified',
  },
  {
    type: 'TXT',
    name: 'send',
    value: 'v=spf1 include:_spf.example.com ~all',
    status: 'pending',
  },
  { type: 'TXT', name: '_dmarc', value: 'v=DMARC1; p=none;', isOptional: true },
];
```

The records a person has to publish at their DNS host (a domain's mail records, a custom domain):
type, name, value, and the priority and status columns when any record has one. Names and values
are mono, never cut (a long key wraps), and each has an icon `CopyButton` that says "Copied" for a
moment, named after its record ("Copy the value of the TXT record send"); without a Clipboard API
it says "Copy failed" and never throws. A status is a badge with a word (`pending` · `verified` ·
`failed`), an optional record says "Optional". On narrow screens each record is a block of
labelled rows. It's a framed `Table`, so its props work too. Props: `dnsRecords`, `dnsLabel` (the
table's name, "DNS records"), the column names `dnsTypeLabel`, `dnsNameLabel`, `dnsValueLabel`,
`dnsPriorityLabel`, `dnsStatusLabel`, `dnsOptionalLabel`, `dnsEmptyLabel` ("No records", shown
when the list is empty), `dnsGetStatusLabel(status)`, `dnsGetCopyLabel(field, record)`, and the
copy buttons' `cpyCopiedLabel`, `cpyFailedLabel`, `cpyOnCopy`.

### HTML preview

```tsx
<HtmlPreview
  hpvHtml={message.html}
  hpvTitle={`Preview: ${message.subject}`}
  hpvViewport={viewport}
  hpvHeight={640}
/>
```

HTML nobody vetted (an email body), shown safely: never put in the page, but in a sandboxed
`iframe` (`sandbox=""`: no scripts, forms, popups or navigating the page, and an origin of its own)
whose document starts with a Content-Security-Policy that forbids every resource but inline
styles and `data:` images, so opening the preview tells no tracking pixel the message was read.
The HTML goes into the body after the policy, so nothing in it can come first; its links don't
open. Props: `hpvHtml`, `hpvTitle` (the frame's name, "Preview"), `hpvViewport` (`desktop`, the
whole width · `mobile`, a phone's), `hpvHeight` (a number is px; default 600px), and
`hpvAllowRemoteImages` (lets `https:` images in: off by default). The height is fixed and the HTML
scrolls inside it: a sandboxed frame of another origin can't be measured from the page. Other
props go to the box around the frame; the frame itself takes none, so nothing can loosen it.

## Navigation (`components`)

### Pagination

```tsx
<Pagination pgnPage={page} pgnPageCount={20} pgnOnPageChange={setPage} />

<Pagination
  pgnPage={page}
  pgnPageCount={20}
  pgnGetHref={(page) => `?page=${page}`}
  pgnLinkAs={NextLink}
/>
```

Props: `pgnPage` (from 1), `pgnPageCount`, `pgnOnPageChange` (page buttons) or `pgnGetHref`
(page links; `pgnLinkAs` is the link component, given `href`), `pgnSiblingCount` (1),
`pgnBoundaryCount` (1), `pgnSize`, and the labels `pgnLabel` ("Pagination"),
`pgnPreviousLabel` ("Previous page"), `pgnNextLabel` ("Next page"), `pgnGetPageLabel`
(`` (page) => `Page ${page}` ``). The current page (`aria-current="page"`) is a plain button, the
others only their number. Previous / next are disabled at the ends.
For a router whose link takes `to`, wrap it: `({ href, ...props }) => <Link to={href} {...props} />`.

### Breadcrumb

```tsx
<Breadcrumb>
  <Breadcrumb.Item href="/">Home</Breadcrumb.Item>
  <Breadcrumb.Item brcAs={RouterLink} to="/docs">
    Docs
  </Breadcrumb.Item>
  <Breadcrumb.Item brcIsCurrent>Install</Breadcrumb.Item>
</Breadcrumb>
```

Props: `brcSeparator` (default `/`; `›` is mirrored in RTL text, an icon may need mirroring),
`brcLabel` ("Breadcrumb"). Each child becomes a list item, so pass items directly, not in a
fragment. `Breadcrumb.Item`: `brcAs` (a router link), `brcIsCurrent` (`aria-current="page"`);
it's a `span` unless it has an `href` or a `brcAs`.

### Steps

```tsx
<Steps stpCurrent={2} aria-label="Setup">
  <Steps.Item>Your name</Steps.Item>
  <Steps.Item>Your workspace</Steps.Item>
</Steps>
```

Where a person is in a short flow (a wizard, an onboarding): numbered steps in a row, joined by a
line. The steps before `stpCurrent` (from 1) are complete: a check in the tone, and
`stpCompletedLabel` (default "completed", in your language) read after their label. The current
one has `aria-current="step"`. The flow's state is yours: the component only draws it. Labels
truncate, so keep them to a few words.

### NavList

```tsx
<nav aria-label="Docs">
  <NavList>
    <NavList.Item>
      <NavList.Link navAs={RouterLink} to="/docs" aria-current="page">
        Introduction
      </NavList.Link>
    </NavList.Item>
    <NavList.Item>
      <NavList.Group navLabel="Elements" open>
        <NavList>
          <NavList.Item>
            <NavList.Link href="/docs/button">Button</NavList.Link>
          </NavList.Item>
        </NavList>
      </NavList.Group>
    </NavList.Item>
  </NavList>
</nav>
```

A vertical list of links (a sidebar, the contents of a page). The current link is the one with
`aria-current` (`page`, `location`, …). Props: `navVariant` (`soft` default: the current row
filled, in neutral · `line`: marked on a guide line, for "On this page"). `NavList.Link`: `navAs`
(a router link), `navIconStart` (an icon before the label, decorative), `navIconEnd` (a count or a
badge at the end of the row). `NavList.Group`: `navLabel`; a native `<details>` (`open` / `onToggle`), so it opens
without script; put the group's own `NavList` inside. Nested lists are indented on a guide line.

### Table of contents (`useActiveSectionId`, `hooks`)

Scroll-spy: the id of the section being read, the last one whose top passed the reading line
(below `--ms-scroll-offset`, e.g. a fixed header), or the last section at the page's end. `null`
on the server and in the first render. Mark its link `aria-current="location"`.

```tsx
const activeId = useActiveSectionId(SECTION_IDS);

<nav aria-label="Contents">
  <NavList navVariant="line">
    {SECTION_IDS.map((id) => (
      <NavList.Item key={id}>
        <NavList.Link
          href={`#${id}`}
          aria-current={id === activeId ? 'location' : undefined}
        >
          {titles[id]}
        </NavList.Link>
      </NavList.Item>
    ))}
  </NavList>
</nav>;
```
