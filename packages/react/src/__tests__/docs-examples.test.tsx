// Compiles and renders the examples of docs/components.md, so the docs can't drift from the API
import type { Tone } from '@mainset/ui-core';
import { hoverRecipe } from '@mainset/ui-core';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { Layout, useLayout } from '../blocks/index.mjs';
import { Accordion } from '../components/stateful/Accordion/index.mjs';
import { Animate } from '../components/stateful/Animate/index.mjs';
import { Avatar } from '../components/stateful/Avatar/index.mjs';
import { CopyButton } from '../components/stateful/CopyButton/index.mjs';
import { Dialog } from '../components/stateful/Dialog/index.mjs';
import type { DnsRecord } from '../components/stateful/DnsRecords/index.mjs';
import { DnsRecords } from '../components/stateful/DnsRecords/index.mjs';
import { Menu } from '../components/stateful/Menu/index.mjs';
import { Popover } from '../components/stateful/Popover/index.mjs';
import { RecoveryCodes } from '../components/stateful/RecoveryCodes/index.mjs';
import { SecretValue } from '../components/stateful/SecretValue/index.mjs';
import { Tabs } from '../components/stateful/Tabs/index.mjs';
import { Tooltip } from '../components/stateful/Tooltip/index.mjs';
import { Alert } from '../components/stateless/Alert/index.mjs';
import { AvatarGroup } from '../components/stateless/AvatarGroup/index.mjs';
import { Breadcrumb } from '../components/stateless/Breadcrumb/index.mjs';
import { Button } from '../components/stateless/Button/index.mjs';
import { Disclosure } from '../components/stateless/Disclosure/index.mjs';
import { Field } from '../components/stateless/Field/index.mjs';
import { HtmlPreview } from '../components/stateless/HtmlPreview/index.mjs';
import { NavList } from '../components/stateless/NavList/index.mjs';
import { Pagination } from '../components/stateless/Pagination/index.mjs';
import { Stat } from '../components/stateless/Stat/index.mjs';
import { Timeline } from '../components/stateless/Timeline/index.mjs';
import { UsageMeter } from '../components/stateless/UsageMeter/index.mjs';
import { useOverlay } from '../containers/MainSetContext/MainSetContext.mjs';
import { MainSetProvider } from '../containers/MainSetContext/MainSetProvider.js';
import { useToast } from '../containers/Toast/index.mjs';
import { CardBasic } from '../elements/CardBasic/index.mjs';
import { Checkbox } from '../elements/Choice/index.mjs';
import { Code } from '../elements/Code/index.mjs';
import { Container } from '../elements/Container/index.mjs';
import { Grid } from '../elements/Grid/index.mjs';
import { IconTile } from '../elements/IconTile/index.mjs';
import { Input, Select } from '../elements/Input/index.mjs';
import { KeyboardKey } from '../elements/KeyboardKey/index.mjs';
import { Link } from '../elements/Link/index.mjs';
import { Progress } from '../elements/Progress/index.mjs';
import { Prose } from '../elements/Prose/index.mjs';
import { Section } from '../elements/Section/index.mjs';
import { Skeleton } from '../elements/Skeleton/index.mjs';
import { Stack } from '../elements/Stack/index.mjs';
import { Table } from '../elements/Table/index.mjs';
import { Heading, TextSection } from '../elements/Typography/index.mjs';
import { VisuallyHidden } from '../elements/VisuallyHidden/index.mjs';
import { useActiveSectionId, useFormHandler } from '../hooks/index.mjs';

type SignupValues = { email: string; plan: string; news: boolean };

function RouterLink({
  to,
  ...props
}: { to: string } & React.ComponentProps<'a'>) {
  return <a href={to} {...props} />;
}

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

const CopyIcon = () => <svg aria-hidden="true" />;
const secretKey = 'ms_sk_example';
const rename = () => undefined;
const remove = () => undefined;
const unarchive = () => undefined;

function Overlays() {
  const { toast } = useToast();

  return (
    <>
      <Button
        onClick={() => {
          toast({ tstTitle: 'Saved', srfTheme: 'success' });
          toast({
            tstTitle: 'Message archived',
            tstAction: { label: 'Undo', onClick: unarchive },
          });
        }}
      >
        Toast
      </Button>
      <Popover popPlacement="bottom" popAlign="end">
        <Popover.Trigger>
          <Button>Filters</Button>
        </Popover.Trigger>
        <Popover.Content aria-label="Filters">…</Popover.Content>
      </Popover>
      <Tooltip tipContent="Copy link">
        <Button btnIsIcon aria-label="Copy link">
          <CopyIcon />
        </Button>
      </Tooltip>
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
      <Tabs tbsDefaultId="profile">
        <Tabs.List aria-label="Account">
          <Tabs.Trigger tbsId="profile">Profile</Tabs.Trigger>
          <Tabs.Trigger tbsId="billing">Billing</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content tbsId="profile">…</Tabs.Content>
        <Tabs.Content tbsId="billing">…</Tabs.Content>
      </Tabs>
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
      <Alert
        srfTheme="warning"
        alrtTitle="Payment failed"
        alrtActions={<Button btnSize="sm">Retry</Button>}
      >
        Your card was declined.
      </Alert>
      <DeleteProject onDelete={() => undefined} />
    </>
  );
}

type Invoice = { id: string; amount: string };
type Member = { id: string; name: string; photoUrl?: string };

const NextLink = (props: React.ComponentProps<'a'>) => <a {...props} />;

function DataDisplay({
  rows,
  members,
  user,
}: {
  rows: Invoice[];
  members: Member[];
  user?: Member;
}) {
  const [sort, setSort] = React.useState<{
    column: string;
    direction: 'ascending' | 'descending';
  }>({ column: 'id', direction: 'ascending' });
  const sortBy = (column: string) =>
    setSort({
      column,
      direction:
        sort.column === column && sort.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    });
  const selectedId = 'INV-2';
  const [page, setPage] = React.useState(1);

  return (
    <>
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
      <Avatar avtSrc={user?.photoUrl} avtName={user?.name} avtSize="sm" />
      <AvatarGroup aria-label="Members" avtSize="sm" avtMax={3}>
        {members.map((member) => (
          <Avatar
            key={member.id}
            avtName={member.name}
            avtSrc={member.photoUrl}
          />
        ))}
      </AvatarGroup>
      <div aria-busy={!user}>
        <Skeleton sklVariant="circle" sklIsLoading={!user}>
          <Avatar avtName={user?.name} />
        </Skeleton>
        <Skeleton sklVariant="text" sklLines={3} />
      </div>
      <Progress aria-label="Upload" prgValue={3} prgMax={8} prgTone="success" />
      <Progress aria-label="Loading results" />
      <Pagination pgnPage={page} pgnPageCount={20} pgnOnPageChange={setPage} />
      <Pagination
        pgnPage={page}
        pgnPageCount={20}
        pgnGetHref={(page) => `?page=${page}`}
        pgnLinkAs={NextLink}
      />
      <Breadcrumb>
        <Breadcrumb.Item href="/">Home</Breadcrumb.Item>
        <Breadcrumb.Item brcAs={RouterLink} to="/docs">
          Docs
        </Breadcrumb.Item>
        <Breadcrumb.Item brcIsCurrent>Install</Breadcrumb.Item>
      </Breadcrumb>
    </>
  );
}

it('the data display and navigation examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <DataDisplay
      rows={[
        { id: 'INV-1', amount: '12.00' },
        { id: 'INV-2', amount: '980.50' },
      ]}
      members={[
        'Ada Lovelace',
        'Grace Hopper',
        'Linus Torvalds',
        'Alan Kay',
      ].map((name, index) => ({ id: String(index), name }))}
    />,
  );

  expect(markup).toContain('aria-sort="ascending"');
  expect(markup).toContain('aria-label="1 more"');
  expect(markup).toContain('ms-progress--indeterminate');
  expect(markup).toContain('href="?page=2"');
  expect(markup).toContain(
    '<a href="/docs" class="ms-breadcrumb__link">Docs</a>',
  );
});

// The usage meter, stat and timeline examples' names
const usage = { recipients: 4200, storageGb: 1.5 };
const plan = { recipientLimit: 5000 };
const i18n = { language: 'en' };
const stats = { delivered: 12480, bounceRate: 0.004 };
const events: {
  id: string;
  title: string;
  tone?: Tone;
  at: string;
  detail?: string;
}[] = [
  { id: 'sent', title: 'Sent', at: '2026-12-21T10:00:04Z' },
  {
    id: 'delivered',
    title: 'Delivered',
    tone: 'success',
    at: '2026-12-21T10:00:06Z',
    detail: 'Accepted by mx.example.com',
  },
];
const formatTime = (at: string) => at.slice(11, 19);

function UsageOverview() {
  return (
    <>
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
    </>
  );
}

it('the usage meter, stat and timeline examples compile and render', () => {
  const markup = renderToStaticMarkup(<UsageOverview />);

  expect(markup).toContain('aria-valuetext="4,200 / 5,000 recipients"');
  expect(markup).toContain('<dd class="ms-stat__value">0.4%</dd>');
  expect(markup).toContain(
    '<li class="ms-timeline__item ms-timeline__item--toned ms-tone-success">',
  );
});

// The DNS records example's names
function DomainRecords({
  domain,
  t,
}: {
  domain: { records: DnsRecord[] };
  t: (key: string) => string;
}) {
  return (
    <DnsRecords
      dnsRecords={domain.records}
      dnsGetStatusLabel={(status) => t(`dns.status.${status}`)}
    />
  );
}

it('the DNS records example compiles and renders', () => {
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
    {
      type: 'TXT',
      name: '_dmarc',
      value: 'v=DMARC1; p=none;',
      isOptional: true,
    },
  ];
  const markup = renderToStaticMarkup(
    <DomainRecords domain={{ records }} t={(key) => key} />,
  );

  expect(markup).toContain('>dns.status.verified</span>');
  expect(markup).toContain(
    '<span class="ms-dns-records__marker">Optional</span>',
  );
});

// The HTML preview example's names
const message = { html: '<p>Welcome aboard</p>', subject: 'Welcome' };
const viewport = 'mobile';

it('the HTML preview example compiles and renders', () => {
  const markup = renderToStaticMarkup(
    <HtmlPreview
      hpvHtml={message.html}
      hpvTitle={`Preview: ${message.subject}`}
      hpvViewport={viewport}
      hpvHeight={640}
    />,
  );

  expect(markup).toContain('sandbox=""');
  expect(markup).toContain('--ms-html-preview-height:640px');
});

// The secret value and recovery codes examples' names
const secret = { name: 'API_KEY', version: 3 };
const api = { revealSecret: async (name: string) => `${name}:${secretKey}` };
const showError = (error: unknown) => error;
const t = (key: string, { count }: { count: number }) => `${key} ${count}`;
const codes = ['abcde-fghij', 'klmno-pqrst'];
const email = 'ada@example.com';

it('the overlay, disclosure and feedback examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <MainSetProvider>
      <Overlays />
      <CopyButton cpyText={secretKey} cpyLabel="Copy key" />
      <CopyButton
        cpyText={secretKey}
        cpyLabel="Copy key"
        btnIsIcon
        btnSize="sm"
      />
      <SecretValue
        key={secret.version}
        scvLabel={secret.name}
        scvOnReveal={() => api.revealSecret(secret.name)}
        scvOnRevealError={showError}
        scvTimerLabel={(seconds) => t('secrets.hidesIn', { count: seconds })}
      />
      <RecoveryCodes
        rccCodes={codes}
        rccFileName="mainset-recovery-codes.txt"
        rccFileIntro={`mainset recovery codes for ${email}. Each works once.`}
      />
    </MainSetProvider>,
  );

  expect(markup).toContain('aria-label="Copy key"');
  expect(markup).toContain('aria-label="API_KEY"');
  expect(markup).not.toContain(secretKey.slice(0, 8));
  expect(markup).toContain('<code translate="no">abcde-fghij</code>');

  expect(markup).toContain('aria-haspopup="menu"');
  expect(markup).toContain('role="tablist"');
  expect(markup).toContain('class="ms-disclosure"');
  expect(markup).toContain('role="alert"');
});

it('the docs examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <>
      <Button btnAs={RouterLink} to="/pricing" srfVariant="solid">
        See pricing
      </Button>
      <Section secAs="footer" bgColor="sunken">
        <Container
          spcType="pv"
          spcScale="section"
          spcSize={{ base: 'xs', md: 'lg' }}
        >
          <Stack
            flxDirection={{ base: 'column', md: 'row' }}
            layJustify="space-between"
          >
            …
          </Stack>
        </Container>
      </Section>
      <Heading hAs="h1" txtSize="lg">
        Settings
      </Heading>
      <VisuallyHidden vhAs="a" href="#main" vhIsFocusable>
        Skip to content
      </VisuallyHidden>
      <SignupForm onSignup={() => undefined} />
    </>,
  );

  expect(markup).toContain('<form class="ms-flex');
  expect(markup).toContain('<footer class="ms-section');
});

const ArrowRight = (props: React.ComponentProps<'svg'>) => <svg {...props} />;
const SearchIcon = () => <svg aria-hidden="true" />;
const features = [{ id: 'offline' }, { id: 'typos' }];
const SECTION_IDS = ['data', 'rights'];
const titles: Record<string, string> = { data: 'Data', rights: 'Rights' };

function Language() {
  const [locale, changeLanguage] = React.useState('en');

  return (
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
  );
}

function Contents() {
  const activeId = useActiveSectionId(SECTION_IDS);

  return (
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
    </nav>
  );
}

it('the landing-page examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <MainSetProvider>
      <TextSection txtAs="p" txtVariant="overline" txtColor="primary">
        Products
      </TextSection>
      <Heading hAs="h2" txtSize="display-sm" txtWrap="balance">
        Find any document
      </Heading>
      <TextSection
        txtAs="p"
        txtVariant="lead"
        txtColor="muted"
        txtWrap="pretty"
      >
        …
      </TextSection>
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
      <CardBasic srfHover="border" crdIsInteractive hvrEffect="lift">
        <IconTile>
          <SearchIcon />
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
      <Animate anmSlide="up" anmFade={false}>
        <Heading hAs="h1" txtSize="display-base">
          Software users love
        </Heading>
      </Animate>
      <Stack stkAs="ul">
        {features.map((feature, index) => (
          <Animate
            key={feature.id}
            anmAs="li"
            anmTrigger="visible"
            anmSlide="up"
            anmDelay={index * 80}
          >
            …
          </Animate>
        ))}
      </Stack>
      <Language />
      <Contents />
    </MainSetProvider>,
  );

  expect(markup).toContain('ms-link--stretched');
  expect(markup).toContain('ms-animate--state-enter');
  expect(markup).toContain('ms-hover--nudge-end');
  expect(markup).toContain('aria-haspopup="menu"');
});

it('the code, prose, disclosure and nav list examples compile and render', () => {
  const markdownHtml = '<h2>Install</h2>';
  const markup = renderToStaticMarkup(
    <>
      <TextSection txtAs="p">
        Run <Code>pnpm build</Code>, or press <KeyboardKey>⌘K</KeyboardKey>.
      </TextSection>
      <Prose
        prsAs="article"
        dangerouslySetInnerHTML={{ __html: markdownHtml }}
      />
      <Disclosure dscSummary="Shipping">Free over 50 €.</Disclosure>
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
    </>,
  );

  expect(markup).toContain('<code class="ms-code">pnpm build</code>');
  expect(markup).toContain(
    '<article class="ms-prose"><h2>Install</h2></article>',
  );
  expect(markup).toContain('<details class="ms-disclosure">');
  expect(markup).toContain('<details class="ms-nav-list__group" open="">');
  expect(markup).toContain(
    'aria-current="page"><span class="ms-nav-list__label">Introduction</span></a>',
  );
});

it('the blocks examples (docs/blocks.md) compile and render', () => {
  function FiltersButton() {
    const { aside } = useLayout();

    return (
      <Button onClick={aside.toggle} aria-expanded={aside.isExpanded}>
        Filters
      </Button>
    );
  }

  const markup = renderToStaticMarkup(
    <MainSetProvider>
      <Layout blLayNavBarCollapsible="rail" blLayDefaultCollapsed={['aside']}>
        <Layout.Header
          blLayPosition="fixed"
          blLayVariant="transparent"
          blLayScrolledVariant="frosted"
        >
          <Layout.Toggle />
          <FiltersButton />
        </Layout.Header>
        <Layout.NavBar aria-label="Main">
          <NavList>
            <NavList.Item>
              <NavList.Link navAs={RouterLink} to="/apps">
                <Layout.Label>Apps</Layout.Label>
              </NavList.Link>
            </NavList.Item>
          </NavList>
        </Layout.NavBar>
        <Layout.Content>
          <p>page</p>
          <Layout.Footer>© Acme</Layout.Footer>
        </Layout.Content>
        <Layout.Aside>filters</Layout.Aside>
      </Layout>
    </MainSetProvider>,
  );

  expect(markup).toContain('ms-block-layout--navbar-collapsible-rail');
  expect(markup).toContain(
    'ms-block-layout__header--position-fixed ms-block-layout__header--variant-transparent ms-block-layout__header--scrolled-variant-frosted',
  );
  expect(markup).toContain('<span class="ms-block-layout__label">Apps</span>');
  expect(markup).toContain(
    'class="ms-block-layout__panel ms-block-layout__aside" data-collapsed=""',
  );
  expect(markup).toContain(
    'aria-expanded="false" type="button">Filters</button>',
  );
});
