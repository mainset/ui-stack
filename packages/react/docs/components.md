# Components

Every component renders [`@mainset/ui-core`](../../ui-core/docs/elements.md) classes and adds
behaviour. For customizing the looks (tokens, tones, dark mode), see [Theming in React](./theming.md).

## Conventions

- **Prefixed props.** Each component family has a prefix (`btn*`, `srf*`, `spc*`, `flx*`,
  `lay*`, `grd*`, `ctn*`, `txt*`, `lnk*`, `ctl*`, `fld*`, `ing*`, `nmb*`, `otc*`, `cal*`, `dtp*`, `flu*`, `scr*`, `srt*`, `anm*`, `hvr*`…), so props are easy to grep and never
  collide with HTML attributes.
- **`*As` picks the tag**: `btnAs`, `srfAs`, `boxAs`, `stkAs`, `flxAs`, `grdAs`, `secAs`,
  `ctnAs`, `scrAs`, `spcAs`, `txtAs`, `lnkAs`, `vhAs`, `hAs`, `alrtAs`, `mnuAs`, `anmAs`. Each allows only the tags that make sense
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
- **Forms are uncontrolled**: native inputs with `name` / `defaultValue`, read on submit
  (`FormData`).

Where things live:

| Import                      | Holds                                                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@mainset/react/elements`   | one ui-core element each                                                                                                                                         |
| `@mainset/react/components` | UI you place on a page, built from elements; may keep its own UI state (open, selected, loaded, copied)                                                          |
| `@mainset/react/blocks`     | whole compositions with their structure defined: `Layout`, `PageHeader`, `SettingsSection`, `SignIn`, `Pricing` ([Blocks](./blocks.md))                          |
| `@mainset/react/containers` | the provider, mounted once at the root: `MainSetProvider`, its store and hooks (`useMainSetState`, `useOverlay`, `useTheme`, `useToast` …) ([State](./state.md)) |
| `@mainset/react/hooks`      | hooks with no markup                                                                                                                                             |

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
| `ScrollArea`                   | `scrAs`, `scrAxis`, `scrScrollbar`, spacing                                                      | scrolls by itself, see [below](#scroll-area)          |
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

### Scroll area

A box that scrolls what doesn't fit in it, instead of the page. In an app whose columns scroll by themselves
on a wide screen, while a phone scrolls the page:

```tsx
<ScrollArea
  scrAs="main"
  scrAxis={{ base: 'none', lg: 'block' }}
  scrScrollbar="hover"
>
  …
</ScrollArea>
```

`scrAxis`: `block` (default) · `inline` · `both` · `none`. `scrScrollbar`: `auto` (default) · `hover`, a thin
bar whose thumb shows while the pointer or the focus is in the area. It needs a limit from around it, see
[the element](../../ui-core/docs/elements.md#scroll-area).

With nothing focusable inside (a long text), a keyboard can't reach it in every browser: give it
`tabIndex={0}`, `role="region"` and an `aria-label`.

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

| Component     | Props                                                                                                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`      | `btnAs`, `btnSize`, `btnIsPending` (a spinner over the label, `aria-busy`; clicks do nothing, the focus stays), `btnIsDisabled`, `btnIconStart`, `btnIconEnd`, `srfTheme`, `srfVariant`, `srfHover`, `hvr*` |
| `ButtonBasic` | the same, unsized (no control height / padding)                                                                                                                                                             |
| `CloseButton` | an icon button (×), `aria-label` "Close" by default; `children` replace the icon                                                                                                                            |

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

### Button group

```tsx
<ButtonGroup aria-label="Deploy">
  <Button srfVariant="solid" onClick={deploy}>
    Deploy
  </Button>
  <Menu mnuAlign="end">
    <Menu.Trigger>
      <Button srfVariant="solid" btnIsIcon aria-label="More ways to deploy">
        <ChevronDown />
      </Button>
    </Menu.Trigger>
    <Menu.List>
      <Menu.Item mnuOnSelect={deployWithoutCache}>
        Deploy without the cache
      </Menu.Item>
    </Menu.List>
  </Menu>
</ButtonGroup>
```

`Button`s of one size that belong together, joined with a hairline between them: a `role="group"`, so
name it with an `aria-label`. The example is a split button: the action, and a menu of its variants.
`btgIsVertical` puts them one under the other. The buttons keep their props; without a
`srfVariant` the group looks like one plain button in parts. For one choice out of a few, use a
[`SegmentedControl`](#segmented-control-and-slider).

## Forms

| Component                       | From         | Props                                                                                                                                                                                 |
| ------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Input`                         | `elements`   | `ctlSize`, `type` (text-like types), native attributes                                                                                                                                |
| `Textarea`                      | `elements`   | `ctlSize`, `rows` (default 3)                                                                                                                                                         |
| `Select`                        | `elements`   | `ctlSize`, `<option>` children; `className` on the select                                                                                                                             |
| `Checkbox` / `Radio` / `Switch` | `elements`   | native attributes; `children` become the label; `Checkbox` also `chkIsIndeterminate`                                                                                                  |
| `RadioCard`                     | `components` | a radio as a card, for an option that needs a word more: `children` (its name), `rdcHint`, native radio attributes                                                                    |
| `Label`                         | `elements`   | `lblIsRequired`                                                                                                                                                                       |
| `Field`                         | `components` | `fldLabel`, `fldHint`, `fldError`, `fldIsRequired`, `fldControlId`; one control as child                                                                                              |
| `Fieldset`                      | `components` | `fdsLegend`, `fdsHint`, `fdsError`, `fdsIsRequired`; checkboxes, radios or fields as children                                                                                         |
| `InputGroup`                    | `components` | `ingStart`, `ingEnd`, `ingOnClear`, `ingClearLabel`, `ctlSize`; one `Input` as child                                                                                                  |
| `NumberInput`                   | `components` | `nmbDefaultValue` / `nmbValue` + `nmbOnValueChange`, `nmbMin`, `nmbMax`, `nmbStep`, `nmbLocale`, `nmbFormatOptions`, labels, `ctlSize`, native attributes                             |
| `OneTimeCodeInput`              | `components` | `otcLength`, `otcCharacters`, `otcIsSplit`, `otcDefaultValue` / `otcValue` + `otcOnValueChange`, `otcOnComplete`, `ctlSize`, native attributes                                        |
| `DatePicker`, `Calendar`        | `components` | `name`, `dtpEndName`, `dtpMode`, `dtpValue`, `dtpDefaultValue`, `dtpOnValueChange`, `dtpMin`, `dtpMax`, `dtpIsDateDisabled`, `dtpPresets`, `dtpLocale`, `dtpLabels`                   |
| `FileUpload`                    | `components` | `accept`, `multiple`, `name`, `fluTitle`, `fluHint`, `fluMaxSize`, `fluOnFilesAdd`, `fluOnFilesReject`; `FileUpload.List`, `FileUpload.Item`                                          |
| `Combobox`                      | `components` | a field that picks from a list: [below](#combobox)                                                                                                                                    |
| `SegmentedControl`              | `components` | `sgcOptions` (`value`, `label`, `ariaLabel` for an icon-only option, `isDisabled`), `sgcValue` (`null`: none yet), `sgcOnChange` (controlled), `sgcName`, `sgcSize`, `sgcIsFullWidth` |
| `Slider`                        | `elements`   | `value` (controlled), `min` (0), `max` (100), `onChange`, native range attributes                                                                                                     |

`Field` gives its control the `id`, `aria-describedby` (hint + error), `aria-invalid` and
`required`; the control stays uncontrolled:

```tsx
import { Button, Field } from '@mainset/react/components';
import { Checkbox, Input, Select, Stack } from '@mainset/react/elements';

function SignupForm({ onSignup }: { onSignup: (form: FormData) => void }) {
  return (
    <Stack
      stkAs="form"
      onSubmit={(event) => {
        event.preventDefault();
        onSignup(new FormData(event.currentTarget));
      }}
    >
      <Field fldLabel="Email" fldHint="We never share it" fldIsRequired>
        <Input name="email" type="email" autoComplete="email" />
      </Field>
      <Field fldLabel="Plan">
        <Select name="plan" defaultValue="free">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </Select>
      </Field>
      <Checkbox name="news">Send me product news</Checkbox>
      <Button type="submit" srfVariant="solid">
        Sign up
      </Button>
    </Stack>
  );
}
```

A checkbox or a switch that's off isn't in the `FormData` at all: read it with
`form.has('news')`, everything else with `form.get('email')`. React's own `action` and
`useActionState` work the same way (`<Stack stkAs="form" action={signUp}>`), and so does any form
library that registers native inputs.

Every control follows the `dir` of its section: `<Box boxAs="section" dir="rtl">` mirrors the
fields, switches and labels inside, on an LTR page too.

Checked colors follow the tone: `<Box className={toneRecipe('success')}>` around a group, or
`ms-tone-*` on any ancestor.

### Fieldset

```tsx
<Fieldset
  fdsLegend="Notify me about"
  fdsHint="Sent to the owner of the project."
  fdsError={errors.topics}
>
  <Checkbox name="topics" value="deploys">
    Failed deploys
  </Checkbox>
  <Checkbox name="topics" value="billing">
    Invoices
  </Checkbox>
</Fieldset>
```

Controls that belong together, under one name: a native `fieldset` and `legend` with the look of a
`Field`. The hint sits under the legend, where it's read before the choices, the error under the
group; both describe it (`aria-describedby`). `fdsIsRequired` marks the legend; put `required` on the
radios or fields themselves, a `fieldset` has none. The native `disabled` disables everything inside.
For fields rather than choices, put them in a `Stack` or a `Grid` inside it.

### Input group

One field frame around an `Input` with things inside it: an icon, a prefix, a unit, a keyboard
key, a small button. A click on an icon or a text focuses the input; a text also describes it to
screen readers. It works in a `Field`, and looks like the `Input` alone in every state.

```tsx
import { Button, Field, InputGroup } from '@mainset/react/components';
import { Input } from '@mainset/react/elements';

<Field fldLabel="Domain">
  <InputGroup ingStart="https://" ingOnClear={() => setResult(null)}>
    <Input name="domain" placeholder="example.com" />
  </InputGroup>
</Field>
<Field fldLabel="Spending limit">
  <InputGroup ingEnd="EUR">
    <Input name="limit" inputMode="decimal" />
  </InputGroup>
</Field>
```

Props: `ingStart`, `ingEnd`, `ctlSize` (it sizes the input too), `ingOnClear` and `ingClearLabel`
("Clear"). With `ingOnClear` a × shows while there is a value: it empties the input (its `onChange`
runs), focuses it, then calls you. `name`, `defaultValue`, `disabled` and the rest stay on the
`Input`.

A password with a "show" button is an input group too:

```tsx
function PasswordField() {
  const [isShown, setIsShown] = React.useState(false);

  return (
    <Field fldLabel="Password">
      <InputGroup
        ingEnd={
          <Button
            btnIsIcon
            btnSize="xs"
            aria-label="Show the password"
            aria-pressed={isShown}
            onClick={() => setIsShown(!isShown)}
          >
            {isShown ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        }
      >
        <Input
          type={isShown ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
        />
      </InputGroup>
    </Field>
  );
}
```

### Number input

A number typed as people write it: `1250,5` and `1.250,50 €` both work in German, and the field
puts it in order when it's left (or on Enter). It's a WAI-ARIA spinbutton: Up / Down step,
Page Up / Page Down step ten times as far, Home / End go to the limits. The − / + buttons step
too, and go on while they're held. The mouse wheel never changes it.

```tsx
<Field fldLabel="Replicas" fldHint="From 1 to 10">
  <NumberInput name="replicas" nmbDefaultValue={2} nmbMin={1} nmbMax={10} />
</Field>
<Field fldLabel="Spending limit">
  <NumberInput
    name="limit"
    nmbLocale="de"
    nmbValue={limit}
    nmbOnValueChange={setLimit}
    nmbMin={0}
    nmbStep={50}
    nmbFormatOptions={{ style: 'currency', currency: 'EUR' }}
  />
</Field>
```

- **Value:** a `number`, or `null` while the field is empty: `nmbDefaultValue`, or `nmbValue` +
  `nmbOnValueChange`. A number out of range becomes the nearest limit; what isn't a number brings
  the last one back.
- **In a form:** `name` submits the plain number (`1250.5`), whatever the notation; `form.reset()`
  brings the first value back.
- **Notation:** `nmbLocale` (give the page's language) and `nmbFormatOptions` (those of
  `Intl.NumberFormat`: a currency, a unit, a percentage). It keeps the decimals it shows: those
  of `nmbStep` (default 1), unless the options or the currency say otherwise.
- **Phones** show a numeric keyboard when `nmbMin` is 0 or more; the iOS one has no minus.
- **Labels:** `nmbDecrementLabel` ("Decrease"), `nmbIncrementLabel` ("Increase").
- `ctlSize`, `disabled`, `readOnly`, `placeholder` and the other attributes are the input's.

### One-time code

A code from a message or an authenticator app, one cell per character. It's a single real input,
so pasting `123-456`, filling it in from an SMS, password managers and screen readers all work.

```tsx
<Field fldLabel="Code from your authenticator app" fldError={error}>
  <OneTimeCodeInput name="code" otcOnComplete={verify} />
</Field>
```

- `otcLength` (6) and `otcCharacters`: `digits` (default) or `alphanumeric`. Anything else in
  pasted text is left out; letters keep their case.
- `otcOnComplete(code)` runs when the last character is there: submit the form.
- `otcDefaultValue`, or `otcValue` + `otcOnValueChange`; `name` submits the code, and to the
  browser the field is invalid until it's whole.
- `otcIsSplit` leaves a wider gap in the middle, for a code that is read in two halves.
- `ctlSize` is `lg` by default (44px cells). The other attributes are the input's.
- The arrow keys and a click go from cell to cell; typing over a character replaces it.

### Date picker

A date field: type the day, or choose it from the calendar its button opens.

```tsx
<Field fldLabel="Due date">
  <DatePicker name="due" dtpLocale="de" dtpMin="2026-12-23" />
</Field>
```

**Values are text, `YYYY-MM-DD`**, in props, callbacks and the submitted form: a day of the
calendar, without a time or a time zone. Don't make them with `date.toISOString()`, which may be
the day before or after.

The day is typed in numbers in the order of `dtpLocale` ("23.12.2026", "23.12.26", "23122026") or
as `2026-12-23`, and written in full when the field is left. A text that isn't a date, or a day
that can't be chosen, stays there to be corrected: the field turns invalid, its value is `null`,
and the browser doesn't send the form and says why (`dtpLabels.invalid`, `.unavailable`).

`dtpMode="range"` is two days, `{ start, end }`, with ranges to choose in one press:

```tsx
<Field fldLabel="Billing period">
  <DatePicker
    dtpMode="range"
    name="from"
    dtpEndName="to"
    dtpDefaultValue={{ start: '2026-11-24', end: '2026-12-23' }}
    dtpPresets={[
      {
        label: 'Last 30 days',
        value: { start: '2026-11-24', end: '2026-12-23' },
      },
    ]}
  />
</Field>
```

| Prop                                              | What it does                                                                                                                                        |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dtpValue`, `dtpDefaultValue`, `dtpOnValueChange` | the day or the range, `null` for an empty field                                                                                                     |
| `name`, `dtpEndName`                              | submit the day, or the first and the last one                                                                                                       |
| `dtpMin`, `dtpMax`, `dtpIsDateDisabled(date)`     | the days to choose from; a range may go over a disabled day                                                                                         |
| `dtpLocale`                                       | the order of the numbers, the names of months and weekdays: the page's language                                                                     |
| `dtpFirstDayOfWeek`                               | 1 is Monday, 7 is Sunday; from the locale by default                                                                                                |
| `dtpLabels`                                       | every text: `choose`, `previousMonth`, `nextMonth`, `presets`, `invalid`, `unavailable`, and the letters of the placeholder, `day`, `month`, `year` |

Native attributes and `ref` go to the input, `className` and `style` to the frame around it.

### Calendar

The calendar of the date picker alone, on a page or in a `Popover` of yours (`calHasAutoFocus`
gives the chosen day the focus when it opens). It isn't a form control: in a form, use
`DatePicker`.

```tsx
<Calendar
  aria-label="Maintenance day"
  calLocale="en"
  calMin="2026-12-23"
  calIsDateDisabled={isWeekend}
  calOnValueChange={setDay}
/>
<Calendar
  aria-label="Period"
  calMode="range"
  calValue={range}
  calOnValueChange={setRange}
/>
```

`calMode`, `calValue`, `calDefaultValue`, `calOnValueChange`, `calMin`, `calMax`,
`calIsDateDisabled`, `calFirstDayOfWeek`, `calLocale` and `calLabels` (`previousMonth`,
`nextMonth`) work as those of `DatePicker`. A range is reported once both days are chosen. Keys:
arrows go by days and weeks (mirrored in an RTL section), Page Up / Page Down by months, with Shift
by years, Home / End to the ends of the week; Escape gives up a range begun.

### File upload

Choose files, or drop them on it. It's a native `<input type="file">` (`accept`, `multiple`,
`required`, `disabled`) in a label. Who holds the files depends on `name`:

- **With a `name`** the input keeps them, shows their names, and submits them with its form:

  ```tsx
  <Field fldLabel="Signed contract" fldError={error}>
    <FileUpload
      name="contract"
      accept=".pdf"
      fluHint="PDF, up to 5 MB"
      fluMaxSize={5_000_000}
      fluOnFilesReject={([rejection]) =>
        setError(`${rejection?.file.name} doesn't fit`)
      }
    />
  </Field>
  ```

- **Without one** the app does: `fluOnFilesAdd(files)` hands them over, the app uploads them and
  lists them:

  ```tsx
  <FileUpload multiple fluHint="SQL or CSV" fluOnFilesAdd={upload} />
  <FileUpload.List aria-label="Files to import">
    {files.map((file) => (
      <FileUpload.Item
        key={file.id}
        fluName={file.name}
        fluSize={file.size}
        fluProgress={file.progress}
        fluError={file.error}
        fluOnRemove={() => remove(file.id)}
      />
    ))}
  </FileUpload.List>
  ```

`fluOnFilesReject(rejections)` tells the files that don't fit, `{ file, reason }[]`: `type` (not
in `accept`), `size` (over `fluMaxSize` bytes) or `count` (more than one without `multiple`). Say
it in the `fldError` of the `Field`. `fluTitle` is "Choose a file or drop it here" by default.

An item shows `fluName`, `fluSize` (bytes, written in `fluLocale`), a progress bar for
`fluProgress` (0–100; leave it out once done) or `fluError` in its place, and a × with
`fluOnRemove` (`fluRemoveLabel`, "Remove").

### Combobox

A field that finds one option, or several, in a list too long to scan: regions, domains, people.
For up to about ten plain options a native `Select` is better, on a phone above all.

```tsx
import { Combobox, Field } from '@mainset/react/components';

const regions = [
  { value: 'waw', label: 'Warsaw', description: '12 ms', group: 'Europe' },
  { value: 'fra', label: 'Frankfurt', description: '19 ms', group: 'Europe' },
  { value: 'iad', label: 'Ashburn', description: '98 ms', group: 'America' },
];

<Field fldLabel="Region" fldIsRequired>
  <Combobox name="region" cmbOptions={regions} cmbDefaultValue="fra" />
</Field>;
```

An option has a `value` (unique), a `label`, and optionally a `description` (a second line), an
`icon`, the `group` it's listed under, and `isDisabled`. Typing keeps the options whose label has every
typed word, ignoring case and accents, those where a word starts with it first.

| Props                                                                            |                                                                                                                                                                    |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cmbValue` + `cmbOnValueChange`, or `cmbDefaultValue`                            | what is chosen: a `value` or `null`                                                                                                                                |
| `cmbIsMultiple`                                                                  | several, as tags in the field, which grows with them; the three above are arrays then                                                                              |
| `cmbIsSearchable={false}`                                                        | a custom select: nothing to type in, for options with icons or a second line                                                                                       |
| `cmbAllowsCustomValue`                                                           | a last row, `Add “anna@kolvane.example”`, chooses the typed text itself                                                                                            |
| `cmbIsClearable`                                                                 | a × in the field takes the choice away                                                                                                                             |
| `cmbFilter`                                                                      | `(options, query) => options` instead of the search above; `null` when the options are the results already                                                         |
| `cmbInputValue` + `cmbOnInputChange`, `cmbIsLoading`                             | the typed text, and a spinner while the app looks it up                                                                                                            |
| `ctlSize`, `cmbPlaceholder`, `name`, `form`, `required`, `disabled`, `readOnly`… | as on an `Input`; attributes and `ref` go to the input, `className` and `style` to the whole field                                                                 |
| the texts                                                                        | `cmbEmptyLabel`, `cmbLoadingLabel`, `cmbClearLabel`, `cmbRemoveLabel` (a tag's ×), `cmbGetCustomLabel(text)`, `cmbGetResultsLabel(count)` (announced as one types) |

**Options from a server.** Keep the typed text, load, and pass what came back; `cmbFilter={null}`
shows it as it is. The text is `''` again when the search is over. An error, or "Type at least two
letters", is a `cmbEmptyLabel`. The label of a value chosen before the first load isn't known yet:
have its option in `cmbOptions`.

```tsx
function RepositoryField() {
  const [text, setText] = React.useState('');
  const { data = [], isFetching } = useRepositories(text);

  return (
    <Field fldLabel="Repository">
      <Combobox
        name="repository"
        cmbOptions={data}
        cmbFilter={null}
        cmbInputValue={text}
        cmbOnInputChange={setText}
        cmbIsLoading={isFetching}
      />
    </Field>
  );
}
```

**Several values, with new ones.**

```tsx
<Field fldLabel="Notify" fldHint="They get an email when a deploy fails.">
  <Combobox
    name="notify"
    cmbIsMultiple
    cmbAllowsCustomValue
    cmbOptions={members}
    cmbValue={notified}
    cmbOnValueChange={setNotified}
  />
</Field>
```

- In a form it submits its `name` as a native field does: one entry per value, `''` for an empty single
  choice; and it goes back to `cmbDefaultValue` when the form is reset.
- Keyboard (WAI-ARIA editable combobox with a listbox popup; the focus stays in the input): ↓ / ↑ open
  the list and move, Home / End, Enter chooses, Escape closes the list and, when it's closed, clears a
  clearable field; Tab moves on without choosing. Backspace in an empty input removes the last tag; the
  × of each tag is a Tab stop. Without the input (`cmbIsSearchable={false}`) letters jump to an option,
  Space opens and chooses.
- All rows are in the DOM: a thousand open and filter at once, several thousand are for the server to
  search. Keep the `cmbOptions` array the same between renders (a constant, state, `useMemo`), or all
  of its rows render each time.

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

An `Alert` has the icon of its tone; `alrtIcon` replaces it, `alrtIcon={null}` leaves it out. Its
actions are beside the text, and under it where the alert is narrow: on a phone, in a dialog or a card.
A long name in it breaks, inline `Code` too, so it's never wider than its place.
Keep them plain: a `solid` button in an alert takes the alert's tone.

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

<CardBasic crdIsFlush>
  <CardBasic.Body>…</CardBasic.Body>
  <CardBasic.Footer>
    <Button btnSize="sm">Invite someone</Button>
  </CardBasic.Footer>
</CardBasic>
```

A flush card can have parts: `CardBasic.Body` has the padding back, `CardBasic.Footer` is a strip along
the bottom edge.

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
backdrop click close the top one only, the page doesn't scroll behind them. When a dialog gives way
to a second one, closing that one gives the focus to what opened the first.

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
- A dialog with fields is a [`FormDialog`](#form-dialog). For a form it doesn't fit, wrap the parts
  in `Dialog.Form` (a `<form>` that keeps their layout), so the submit button in the footer and
  Enter in a field both submit it.
- `useDialog().dismiss()` closes the one it's rendered in; `useOverlay(id)` gives
  `{ isOpen, open, close, toggle }`; outside a component, the store has the same
  (`store.overlay.open(id)`, [State](./state.md)).
- The initial focus goes to an element with `autoFocus` / `data-autofocus`, else the first
  focusable one.
- `start` / `end` follow `dir`: a drawer at `end` opens on the left in an RTL section.

### Form dialog

A dialog that is a form: create, rename, invite. Return the call's promise from `fdlgOnSubmit`: the
dialog waits for it, then closes, or stays open, says why it failed above the fields and keeps
what was typed.

```tsx
<FormDialog
  fdlgIsOpen={isRenaming}
  fdlgOnOpenChange={setIsRenaming}
  fdlgTitle="Rename the project"
  fdlgSubmitLabel="Rename"
  fdlgGetErrorText={(error) => (error as Error).message}
  fdlgOnSubmit={(form) => api.renameProject(project.id, form.get('name'))}
>
  <Field fldLabel="Name">
    <Input name="name" defaultValue={project.name} autoFocus />
  </Field>
</FormDialog>
```

- **The fields** are in `children` and mount when it opens, so each time starts from their
  `defaultValue`. `fdlgOnSubmit` gets them as `FormData`. Give the first one `autoFocus`: without it
  the × has the focus.
- **Pending:** the submit button shows a spinner, and nothing closes the dialog: not Cancel, the ×,
  Escape or a backdrop click. A second submit does nothing.
- **Errors:** `fdlgGetErrorText(error)` says what went wrong ("Something went wrong. Try again.");
  `fdlgErrorTitle` adds a summary above it. Return `null` for what isn't a failure, like a cancelled
  step. What is wrong with one field goes on that `Field` (`fldError`).
- **Labels:** `fdlgCancelLabel` ("Cancel") and `fdlgCloseLabel` ("Close", the ×); pass translated ones.
- **The look:** `fdlgSize` (the `dlgSize` values, default `sm`), `fdlgTheme` (the submit button's
  tone).
- `fdlgIsSubmitDisabled` while there is nothing to submit, e.g. nothing to choose from.
- `fdlgRole="alertdialog"` for a question that needs an answer: no ×, and a backdrop click doesn't
  close it.
- **Your own state** (a mutation library's): pass `fdlgIsPending` and `fdlgError`, and close the
  dialog yourself. A promise that `fdlgOnSubmit` returns is then left alone.
- **A result to show** (a key that is seen once): keep it in a state of its own, and open a second
  `Dialog` with it. The first one closes as usual.
- Native attributes (`id`, `autoComplete`, `noValidate`) go to its `<form>`.

### Confirm dialog

A destructive action, asked once more: a form dialog without fields, an `alertdialog` whose confirm
button is in the error tone. For the worst actions, `cfmTypeToConfirm` asks to type a name first. Return the action's
promise from `cfmOnConfirm`: the dialog waits for it, then closes, or stays open and says it
failed.

```tsx
<ConfirmDialog
  cfmIsOpen={isDeleting}
  cfmOnOpenChange={setIsDeleting}
  cfmTitle="Delete the project?"
  cfmConfirmLabel="Delete"
  cfmTypeToConfirm={project.name}
  cfmOnConfirm={() => api.deleteProject(project.id)}
>
  Its deploys and data go with it. This can’t be undone.
</ConfirmDialog>
```

- **Labels:** `cfmCancelLabel` ("Cancel") and `cfmTypeToConfirmLabel` ("Type “…” to confirm"); pass
  translated ones.
- **The confirm button's tone:** `cfmTheme` (default `error`).
- **Pending:** the confirm button shows a spinner, and nothing closes the dialog, neither Cancel
  nor Escape.
- **Errors:** `cfmGetErrorText(error)` says what went wrong, above the content ("Something went
  wrong. Try again."). Return `null` for what isn't a failure, like a cancelled step.
- **Your own state** (a mutation library's): pass `cfmIsPending` and `cfmError`, and close the
  dialog yourself. A promise that `cfmOnConfirm` returns is then left alone.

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
`end`), `popIsOpen` + `popOnOpenChange`, `popDefaultIsOpen`.

The panel sits next to its trigger in the page, and so does the list of a `Menu`. A scrolling parent doesn't
cut them off, but a parent with `transform`, `filter`, `contain` or `content-visibility` misplaces them and
does: put that property on an element that doesn't hold the trigger.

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
`tipDelay`, `tipIsDisabled`, `tipIsPortaled`. Disabled buttons fire no pointer events: wrap them in a `span`.

`tipIsPortaled` shows it outside of the box its trigger is in: for a trigger inside an element with `transform`,
`filter`, `contain` or `content-visibility` (a long table that renders only what is on screen), which would
misplace the tooltip and cut it off. It then has the theme and the direction of the page, not of the section.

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
`aria-label`. A value that isn't on the page yet: `cpyText={() => api.createLink()}` gets it on the
click, and the button is pending until it's there. The logic alone is `useCopyToClipboard()` (`hooks`):
`const { copy, status } = useCopyToClipboard({ resetAfterMs })` — `copy(text)` resolves to
whether it worked, `status` is `idle` · `pending` · `copied` · `failed`.

### Code block

```tsx
<CodeBlock cdbCode="kolvane deploy --prod" cpyLabel="Copy the command" />

<CodeBlock cdbTitle="kolvane.toml" cdbCode={config}>
  {highlight(config)}
</CodeBlock>
```

A command or a file, with a copy button (a [`CopyButton`](#copy-button), icon only). Props: `cdbCode`
(what is shown and copied), `children` (the same code marked up by a syntax highlighter; there's none
built in), `cdbTitle` (a file name or a language, in a header), `cdbIsWrapped` (long lines wrap
instead of scrolling), `cdbHasCopyButton` (`true`), and the copy button's `cpyLabel`, `cpyCopiedLabel`,
`cpyFailedLabel` and `cpyOnCopy`. Code that scrolls gets a Tab stop, so a keyboard scrolls it too, named
by the title or by `cdbLabel` ("Code"); code that fits gets none. It reads left to right in an RTL
section as well.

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
the person reveals it, then shown as text with a visible countdown, and hidden again by itself.
The copy button copies it without showing it.

```tsx
<SecretValue
  key={secret.version}
  scvLabel={secret.name}
  scvOnReveal={() => api.revealSecret(secret.name)}
  scvOnRevealError={showError}
  scvTimerLabel={(seconds) => t('secrets.hidesIn', { count: seconds })}
/>
```

`scvOnReveal` gets the value when the person clicks "Reveal" or copies it (an API call, a step-up
dialog on the way, or the value itself); without it there are no buttons, for a value nobody can
see again. The value stays for `scvHideAfterSeconds` (30), counted by the clock, so a throttled
background tab still hides it in time; `null` leaves it until the person clicks "Hide". Hiding
drops it from state, not just from view.

- **Never in an attribute:** the value is a text node only — no `title`, no input `value`, no
  `data-*` — and the mask has one length whatever the value's.
- **Screen readers:** the group is named by `scvLabel`; the mask reads `scvHiddenLabel`
  ("Hidden"); the time left is a `timer`, announced once when the value appears (a polite
  `status`), and "Hidden" when it goes, not every second.
- **A new version:** give it a `key` of the secret's version, so a replaced value can't show the
  old one.

Props: `scvLabel`, `scvOnReveal`, `scvHideAfterSeconds`, `scvRevealLabel` ("Reveal"),
`scvHideLabel` ("Hide"), `scvHiddenLabel` ("Hidden"), `scvTimerLabel(seconds)` ("Hides in N s"),
`scvShownLabel` ("Shown": announced where there's no timer),
`scvOnRevealError(error)` (without it the error is thrown), `scvOnHide`, and the copy button's
`cpyLabel` ("Copy"), `cpyCopiedLabel`, `cpyFailedLabel`, `cpyOnCopy`.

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

### Context menu

The menu of a thing itself, a row, a card or a file: the same `Menu.List` and items, opened on the thing.

```tsx
const DeployActions = ({ deploy }: { deploy: Deploy }) => (
  <Menu.List aria-label={`Actions for ${deploy.id}`}>
    <Menu.Item mnuOnSelect={() => redeploy(deploy)}>Redeploy</Menu.Item>
    <Menu.Item mnuAs="a" href={deploy.previewUrl}>
      Open the preview
    </Menu.Item>
  </Menu.List>
);

const DeployRow = ({ deploy }: { deploy: Deploy }) => (
  <ContextMenu>
    <ContextMenu.Trigger>
      <Table.Row>
        <Table.Cell>{deploy.message}</Table.Cell>
        <Table.Cell tblAlign="end">
          <Menu mnuAlign="end">
            <Menu.Trigger>
              <Button btnIsIcon aria-label={`Actions for ${deploy.id}`}>
                …
              </Button>
            </Menu.Trigger>
            <DeployActions deploy={deploy} />
          </Menu>
        </Table.Cell>
      </Table.Row>
    </ContextMenu.Trigger>
    <DeployActions deploy={deploy} />
  </ContextMenu>
);
```

**Everything in it must be reachable elsewhere too**, as by the "…" button here. Nothing on the page says
that a context menu is there, and Safari on iPhone and iPad never opens it.

- It opens at the pointer by a right-click, or a long press where the browser sends `contextmenu` for one
  (Chrome on Android), and at the focused element by the Menu key or Shift+F10. From there it's a `Menu`:
  the same keyboard, and the focus goes back to where it was.
- `ContextMenu.Trigger` takes one element, which must pass on `ref` and event handlers. It has
  `data-state="open"` while its menu is open; a row of a hoverable `Table` stays highlighted by it.
- Name the list by `aria-label`: there's no button to name it.
- A field inside keeps the browser's own menu (paste, spelling).

### Command palette

A search over everything one can do or open here, behind ⌘K: a dialog with a field on top and the
results in groups. It is the quick way for people who know the app, so everything in it also has a
place of its own in the interface.

```tsx
import { Button, CommandPalette } from '@mainset/react/components';
import { useOverlay } from '@mainset/react/containers';
import { useHotkey } from '@mainset/react/hooks';

function ConsoleSearch({ onDeploy }: { onDeploy: () => void }) {
  const palette = useOverlay('search');
  useHotkey('mod+k', palette.toggle);

  const items = React.useMemo(
    () => [
      { id: 'deploys', label: 'Deploys', group: 'Go to', href: '/deploys' },
      {
        id: 'variables',
        label: 'Variables',
        group: 'Go to',
        href: '/variables',
        keywords: ['secrets', 'environment'],
      },
      {
        id: 'deploy',
        label: 'New deploy',
        group: 'Actions',
        shortcut: ['D'],
        onSelect: onDeploy,
      },
    ],
    [onDeploy],
  );

  return (
    <>
      <Button onClick={palette.open}>Search</Button>
      <CommandPalette
        cmdId="search"
        cmdItems={items}
        cmdLinkAs={AppLink}
        cmdPlaceholder="Find a page or an action…"
      />
    </>
  );
}
```

An item has an `id` and a `label`, and optionally a `group`, an `icon`, a `description` (a second line),
`keywords` (other words it's found by) and a `shortcut` (keys shown at its end; bind them with
`useHotkey`). With an `href` it's a link, so ⌘-click and ⌘Enter open a new tab: a plain `<a>`, or
`cmdLinkAs`, which receives the `href`. For a router whose link takes `to`, wrap it:
`({ href, ...props }) => <Link to={href} {...props} />`. `onSelect` runs once the palette is closed and
the focus is back, so it may open a dialog.

- Open it by `cmdId` with `useOverlay`, or control it: `cmdIsOpen` + `cmdOnOpenChange`. Every opening
  starts with an empty search.
- Results from a server: `cmdQuery` + `cmdOnQueryChange` give you the typed text, `cmdIsLoading` shows a
  spinner, and `cmdFilter={null}` shows `cmdItems` as they are. With commands of your own among
  them, search those yourself. `cmdFilter` also takes a search of your own, `(items, query) => items`; the
  default one is that of the [Combobox](#combobox), over the label and the keywords.
- Texts: `cmdLabel` ("Command palette", the dialog's name), `cmdPlaceholder` ("Search…"), `cmdEmptyLabel`,
  `cmdLoadingLabel`, `cmdCloseLabel`, `cmdGetResultsLabel(count)`.
- Keyboard: ↓ / ↑, Home / End, Enter; Escape closes it. Typing always starts from the first result.

### Hotkeys (`useHotkey`, `hooks`)

```tsx
useHotkey('mod+k', palette.toggle);
useHotkey('?', shortcutsDialog.open);
```

Calls the handler for a key pressed anywhere on the page, instead of what the browser does with it.
`mod` is ⌘ on Apple's systems and Ctrl elsewhere; the others are `ctrl`, `meta`, `alt` and `shift`. The
key is the character it types; on a layout of another script (Ukrainian, Greek) a letter is found by its
place. One without a modifier does nothing while somebody types in a field. Keys that repeat while held
down, that a component handled already, or that belong to an IME are left alone.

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

`toast()` returns the id, `dismissToast(id)` closes it. At most 5 are shown. Name the list and the
close button in your language with
`<MainSetProvider toastRegionLabel="Сповіщення" toastDismissLabel="Закрити">`. Outside React (an API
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

`Table`, `DescriptionList`, `Skeleton` and `Progress` are in `elements`; `EmptyState`, `SelectionBar`, `SortableList`, `Tag`,
`Avatar`, `AvatarGroup`, `Meter`, `Stat` and `Timeline` in `components`.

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

Props: `tblSize` (`sm` · `base` · `lg`), `tblIsStriped`, `tblIsHoverable`, `tblIsBordered` (lines between columns too),
`tblIsFramed` (a rounded frame around it), `tblIsStickyHeader`, `tblWrapperProps` (the scrolling wrapper: a `style={{ maxBlockSize }}` for
the sticky header, `tabIndex={0}` + `role="region"` + `aria-label` so a keyboard can scroll it);
everything else goes to the `table`. A caption that only names the table for screen readers is
`<Table.Caption className="ms-visually-hidden">`, so it takes no room. Parts: `Caption`, `Head`, `Body`, `Foot`, `Row`
(`tblIsSelected`), `HeaderCell` (`scope="col"` by default) and `Cell` (`tblAlign`).
`SortableHeaderCell` takes `tblSortDirection` (`ascending` · `descending` · `null`) and
`tblOnSort`. The sort state and the sorting are yours: only the sorted column gets `aria-sort`.

A table too wide for a phone becomes a list of labelled values there.

```tsx
<Table tblIsFramed tblStackedBelow="md" aria-label="Deploys">
  <Table.Head>
    <Table.Row>
      <Table.HeaderCell>Release</Table.HeaderCell>
      <Table.HeaderCell>Branch</Table.HeaderCell>
      <Table.HeaderCell>
        <span className="ms-visually-hidden">Actions</span>
      </Table.HeaderCell>
    </Table.Row>
  </Table.Head>
  <Table.Body>
    {deploys.map((item) => (
      <Table.Row key={item.id}>
        <Table.HeaderCell scope="row">{item.message}</Table.HeaderCell>
        <Table.Cell tblLabel="Branch">{item.branch}</Table.Cell>
        <Table.Cell tblAlign="end">
          <Button btnSize="sm">Redeploy</Button>
        </Table.Cell>
      </Table.Row>
    ))}
  </Table.Body>
</Table>
```

`tblStackedBelow` (`sm` 576px · `md` 768px · `lg` 992px): below it every row is a block. The row header (or
the first cell) is its title, every other `Table.Cell` a line with `tblLabel`, its column's name,
before the value. Leave `tblLabel` out of the cell with the row's actions, the last one: it goes to
the end of the title. A cell without a value takes no line. The header row is still there for
assistive tech, but nobody sees it: a table that is sorted on a phone too needs its own control for
it, e.g. a `Select` above the table.

### Row selection (`Table`, `useRowSelection`, `SelectionBar`)

```tsx
const selection = useRowSelection({ ids: invoices.map(({ id }) => id) });

<div>
  <Table aria-label="Invoices">
    <Table.Head>
      <Table.Row>
        <Table.SelectionHeaderCell
          tblIsChecked={selection.isAllSelected}
          tblIsIndeterminate={selection.isSomeSelected}
          tblOnCheckedChange={selection.toggleAll}
        />
        <Table.HeaderCell>Invoice</Table.HeaderCell>
      </Table.Row>
    </Table.Head>
    <Table.Body>
      {invoices.map(({ id }) => (
        <Table.Row key={id} tblIsSelected={selection.isSelected(id)}>
          <Table.SelectionCell
            tblLabel={`Select ${id}`}
            tblIsChecked={selection.isSelected(id)}
            tblOnCheckedChange={(_isChecked, isShiftKey) =>
              selection.toggle(id, isShiftKey)
            }
          />
          <Table.HeaderCell scope="row">{id}</Table.HeaderCell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table>
  <SelectionBar
    slbCount={selection.selectedIds.length}
    slbOnClear={selection.clear}
  >
    <Button btnSize="sm" onClick={() => sendReminders(selection.selectedIds)}>
      Send a reminder
    </Button>
  </SelectionBar>
</div>;
```

`Table.SelectionHeaderCell` and `Table.SelectionCell`: `tblIsChecked`, `tblIsIndeterminate` (header),
`tblOnCheckedChange(isChecked, isShiftKey)` and `tblLabel`, the checkbox's name: "Select all" in the
header, required in a row (put the row's name in it). On a phone, a stacked table keeps "Select all"
at its top.

`useRowSelection({ ids })` (`hooks`) takes the ids of the rows on the page, in their order, and gives
`selectedIds`, `isSelected(id)`, `isAllSelected`, `isSomeSelected` (some, not all), `toggle(id)`,
`toggleAll()` and `clear()`. `toggle(id, true)` takes every row from the last toggled one to this:
pass `isShiftKey` for a click with Shift. An id that leaves the list leaves the selection, so no
action reaches a row nobody sees.

`SelectionBar`: `slbCount`, `slbGetLabel` (`` (count) => `${count} selected` ``), `slbOnClear` (no
clear button without it), `slbClearLabel` ("Clear the selection"), and the actions as `children`.
Render it always, after the list and in the same parent: it shows when something is selected,
announces how many, and stays at the bottom of the viewport as long as the list is in view.

### Sortable list

A list that people put in order: stages, columns, the filters of a page.

```tsx
<SortableList
  aria-label="Stages"
  srtItems={stages}
  srtGetId={(stage) => stage.id}
  srtGetLabel={(stage) => stage.name}
  srtOnReorder={setStages}
>
  {(stage) => (
    <CardBasic>
      <HStack>
        <SortableList.Handle />
        {stage.name}
      </HStack>
    </CardBasic>
  )}
</SortableList>
```

An item is dragged by its `SortableList.Handle` and by nothing else, so the text in it can still be selected
and its fields still work. ↑ / ↓ on the handle move it too. Place the handle anywhere in the item, or leave it out
where there's nothing to put in order.

| Prop                | What                                                                                          |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `srtItems`          | the items, in their order; you keep them                                                      |
| `srtGetId`          | a key that stays with the item when it moves, never its index: the focus would stay behind    |
| `srtGetLabel`       | the item's name, for its handle and for what is announced                                     |
| `srtOnReorder`      | gets all the items in their new order                                                         |
| `srtGetHandleLabel` | the handle's name, `` (label) => `Move ${label}` ``                                           |
| `srtGetMovedLabel`  | announced after a move, `` (label, position, count) => `${label}: ${position} of ${count}` `` |
| `children`          | `(item, { index, isDragging }) => …`                                                          |

- The space between the items is `--ms-sortable-list-gap`, on the list's `style` or in your CSS.
- An item can hold a list of its own: each moves its own items only.
- **Dragging needs a mouse or a trackpad**: it is the browser's own, which a touch screen may not start. Where a
  list has to be sorted on a phone, add "Move up" and "Move down" to the item's menu.

### Empty state

What a list, a table or a card shows when it has nothing: what's missing, one or two sentences,
and the action that changes it. Nothing yet: say what goes here and offer to create the first one.

```tsx
<EmptyState
  empIcon={<Globe />}
  empTitle="No domains yet"
  empActions={
    <Button srfVariant="solid" onClick={addDomain}>
      Add a domain
    </Button>
  }
>
  Add the address your customers will type. We set up its certificate.
</EmptyState>
```

Nothing found: a way back to the whole list, in a cell across the table.

```tsx
<Table.Row>
  <Table.Cell colSpan={4}>
    <EmptyState
      empSize="sm"
      role="status"
      empTitle={`No invoices match “${query}”`}
      empActions={
        <Button btnSize="sm" onClick={clearFilters}>
          Clear the filters
        </Button>
      }
    />
  </Table.Cell>
</Table.Row>
```

Failed to load: always a way to try again.

```tsx
<EmptyState
  empSize="sm"
  srfTheme="error"
  empIcon={<CircleAlert />}
  empTitle="Couldn’t load the activity"
  empActions={
    <Button btnSize="sm" onClick={retry}>
      Try again
    </Button>
  }
>
  The server took too long to answer.
</EmptyState>
```

Props: `empTitle`, `children` (the sentences), `empIcon` (a plain icon, decorative), `empActions`,
`empSize` (`base` for a whole page area · `sm` inside a card or a table cell), `srfTheme` (the
icon's tone; `error` also makes it `role="alert"`, so a failed load is announced), `empTitleAs`
(`p` · `h2` · `h3`: a heading where it stands for a page's content). It has no border or background
of its own: the card or the table around it has them. A search that finds nothing isn't an error;
`role="status"` announces it without interrupting.

### Description list

```tsx
<DescriptionList dlsIsDivided>
  <DescriptionList.Item dlsTerm="Created">
    {project.createdAt}
  </DescriptionList.Item>
  <DescriptionList.Item dlsTerm="Status">
    <Badge srfTheme="success" srfVariant="soft" bdgSize="sm">
      Live
    </Badge>
  </DescriptionList.Item>
</DescriptionList>
```

The facts of one thing, a term and its value a row: a `dl`. Props: `dlsLayout` (`row`: the terms in
a column of their own, the value beside, or under its term where the list is too narrow for both ·
`stacked`: always under), `dlsIsDivided` (hairlines between rows). `DescriptionList.Item`: `dlsTerm`,
and the value as `children`. A list with longer terms sets the column's width itself:
`style={{ '--ms-description-list-term-width': '14rem' }}`.

### Tag

```tsx
<Cluster layGapSize="xs">
  {filters.map((filter) => (
    <Tag key={filter.id} tagOnRemove={() => removeFilter(filter.id)}>
      {filter.label}
    </Tag>
  ))}
</Cluster>
```

A small value the person chose and can take away: a filter, a recipient, a chosen option. What
state something is in ("Live", "Failed") is a `Badge`: nobody removes it, and it may take a tone; a
`Tag` is always neutral.

Props: `tagSize` (`base` 24px · `sm` 20px), `tagOnRemove` (shows the × button, which calls it),
`tagRemoveLabel` ("Remove"; the button's name is this and the tag's text, "Remove Production"). A long
text is cut with an ellipsis: give the tag a `title` where that can happen. When a tag goes, the focus
of its × goes with it: move it to what comes next (the next tag, the field).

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

### Meter

```tsx
<Meter
  mtrLabel="Recipients this month"
  mtrValue={usage.recipients}
  mtrLimit={plan.recipientLimit}
  mtrUnit="recipients"
  mtrLocale={i18n.language}
/>
<Meter
  mtrLabel="Storage"
  mtrValue={usage.storageGb}
  mtrFormatOptions={{ style: 'unit', unit: 'gigabyte' }}
/>
```

An amount used against a limit: the label, the amount ("1,234 / 5,000 recipients") and a bar
that turns `warning` from `mtrWarningAt` (0.8 of the limit) and `error` from `mtrErrorAt` (1);
`Infinity` turns either off, for an amount where more is good.
It's a `role="meter"`, not a `progressbar` (a measurement in a range, not a task that finishes),
named by its label, with the amount as its `aria-valuetext`; over the limit its value stays at the
maximum and the text tells the real amount. Without `mtrLimit` it's the amount alone: no bar, no
meter. Props: `mtrLabel`, `mtrValue`, `mtrLimit`, `mtrUnit`, `mtrLocale` (give the page's
language, so the server and the browser write numbers alike), `mtrFormatOptions`
(`Intl.NumberFormat` options), `mtrWarningAt`, `mtrErrorAt`, `mtrTone` (the bar below the
warning), `mtrGetValueText({ value, limit })` (the amount's words, for a language where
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
