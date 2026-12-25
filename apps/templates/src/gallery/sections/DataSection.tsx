import {
  Accordion,
  Avatar,
  AvatarGroup,
  Button,
  Meter,
  SecretValue,
  SelectionBar,
  SortableList,
  Stat,
  Timeline,
} from '@mainset/react/components';
import {
  Badge,
  CardBasic,
  Code,
  DescriptionList,
  Grid,
  HStack,
  Heading,
  IconTile,
  Link,
  ScrollArea,
  Stack,
  Table,
  TextSection,
} from '@mainset/react/elements';
import { useRowSelection } from '@mainset/react/hooks';
import { FileText } from 'lucide-react';
import React from 'react';

import { Example } from '../Example';

const INVOICES = [
  ['INV-0412', 'Studio Vlna', '14 Jan 2027', '€ 4,280.00'],
  ['INV-0411', 'Hafen & Söhne', '9 Jan 2027', '€ 960.00'],
  ['INV-0410', 'Pekarnia Rano', '2 Jan 2027', '€ 12,415.50'],
] as const;

const OVERDUE_INVOICES = [
  ['INV-0409', 'Hafen & Söhne', '18 Dec 2026', '€ 2,340.00'],
  ['INV-0405', 'Lumen Fotografie', '11 Dec 2026', '€ 780.00'],
  ['INV-0402', 'Studio Vlna', '4 Dec 2026', '€ 3,115.00'],
  ['INV-0398', 'Brouwerij De Linde', '27 Nov 2026', '€ 1,460.00'],
  ['INV-0391', 'Pekarnia Rano', '20 Nov 2026', '€ 6,205.75'],
] as const;

/** Rows to pick, and the bar with what to do with them */
const RowSelectionExample = () => {
  const [invoices, setInvoices] =
    React.useState<readonly (typeof OVERDUE_INVOICES)[number][]>(
      OVERDUE_INVOICES,
    );
  const selection = useRowSelection({ ids: invoices.map(([id]) => id) });

  return (
    <Example title="Row selection">
      <Table
        tblIsFramed
        tblIsHoverable
        tblStackedBelow="sm"
        aria-label="Overdue invoices"
      >
        <Table.Head>
          <Table.Row>
            <Table.SelectionHeaderCell
              tblIsChecked={selection.isAllSelected}
              tblIsIndeterminate={selection.isSomeSelected}
              tblOnCheckedChange={selection.toggleAll}
            />
            <Table.HeaderCell>Invoice</Table.HeaderCell>
            <Table.HeaderCell>Client</Table.HeaderCell>
            <Table.HeaderCell>Due</Table.HeaderCell>
            <Table.HeaderCell tblAlign="end">Amount</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {invoices.map(([id, client, due, amount]) => (
            <Table.Row key={id} tblIsSelected={selection.isSelected(id)}>
              <Table.SelectionCell
                tblLabel={`Select ${id}`}
                tblIsChecked={selection.isSelected(id)}
                tblOnCheckedChange={(_isChecked, isShiftKey) =>
                  selection.toggle(id, isShiftKey)
                }
              />
              <Table.HeaderCell scope="row">{id}</Table.HeaderCell>
              <Table.Cell tblLabel="Client">{client}</Table.Cell>
              <Table.Cell tblLabel="Due">{due}</Table.Cell>
              <Table.Cell tblAlign="end" tblLabel="Amount">
                {amount}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <SelectionBar
        slbCount={selection.selectedIds.length}
        slbOnClear={selection.clear}
      >
        <Button btnSize="sm">Send a reminder</Button>
        <Button
          btnSize="sm"
          srfTheme="error"
          onClick={() =>
            setInvoices(invoices.filter(([id]) => !selection.isSelected(id)))
          }
        >
          Delete
        </Button>
      </SelectionBar>
    </Example>
  );
};

const STAGES = [
  { name: 'Draft', hint: 'Only your team sees it' },
  { name: 'Sent to the client', hint: 'They get the link by email' },
  { name: 'Paid', hint: 'Closes by itself when the transfer arrives' },
];

const STAGES__RTL = [
  { name: 'مسودة', hint: 'يراها فريقك فقط' },
  {
    name: 'بانتظار موافقة قسم المحاسبة على الفاتورة',
    hint: 'https://api.kolvane.example/hooks/v2/deployments/prj_4mT8vQ2xL0?signature=9f86d081884c7d659a2f',
  },
  { name: 'مدفوعة', hint: 'تُغلق تلقائيًا عند وصول التحويل' },
];

/** Cards put in order by their handle */
const StagesExample = ({
  initialStages,
  ...props
}: Pick<React.ComponentProps<'div'>, 'aria-label' | 'dir' | 'lang'> & {
  initialStages: typeof STAGES;
}) => {
  const [stages, setStages] = React.useState(initialStages);

  return (
    <SortableList
      {...props}
      srtItems={stages}
      srtGetId={({ name }) => name}
      srtGetLabel={({ name }) => name}
      srtOnReorder={setStages}
    >
      {({ name, hint }) => (
        <CardBasic>
          <HStack layGapSize="sm">
            <SortableList.Handle />
            <div style={{ minInlineSize: 0, overflowWrap: 'break-word' }}>
              <TextSection txtAs="div" txtSize="sm" txtWeight="medium">
                {name}
              </TextSection>
              <TextSection txtAs="div" txtSize="xs" txtColor="muted">
                {hint}
              </TextSection>
            </div>
          </HStack>
        </CardBasic>
      )}
    </SortableList>
  );
};

const DOMAINS = [
  {
    name: 'shop.hafen-soehne.example',
    certificate: '14. März 2027',
    target: 'storefront-production.fra1.kolvane.example',
    checked: 'vor 4 Minuten',
  },
  {
    name: 'rechnungsportal-geschaeftskunden.hafen-soehne.example',
    certificate: undefined,
    target: 'billing-production.fra1.kolvane.example',
    checked: 'vor 2 Stunden',
  },
] as const;

const DataSection = () => (
  <Stack layGapSize="lg">
    <Example title="Cards">
      <Grid grdColumns={{ base: 1, sm: 3 }} layGapSize="base">
        <CardBasic>
          <Heading hAs="h3">Plain card</Heading>
          <TextSection txtAs="p" txtSize="sm" txtColor="muted">
            Holds one thing, on the page.
          </TextSection>
        </CardBasic>
        <CardBasic srfHover="border" crdIsInteractive>
          <Heading hAs="h3">
            <Link
              href="#/gallery/data"
              lnkIsStretched
              lnkUnderline="none"
              txtColor="base"
            >
              Whole card is a link
            </Link>
          </Heading>
          <TextSection txtAs="p" txtSize="sm" txtColor="muted">
            Its edge answers to the pointer.
          </TextSection>
        </CardBasic>
        <CardBasic>
          <HStack layGapSize="sm" layAlign="flex-start">
            <IconTile>
              <FileText />
            </IconTile>
            <Stat
              sttLabel="Unpaid"
              sttValue={17655.5}
              sttLocale="en"
              sttFormatOptions={{ style: 'currency', currency: 'EUR' }}
              sttHint="3 invoices"
            />
          </HStack>
        </CardBasic>
      </Grid>
    </Example>
    <Example title="Table">
      <Table tblIsFramed tblIsHoverable aria-label="Invoices">
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Invoice</Table.HeaderCell>
            <Table.HeaderCell>Client</Table.HeaderCell>
            <Table.HeaderCell>Due</Table.HeaderCell>
            <Table.HeaderCell tblAlign="end">Amount</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {INVOICES.map(([id, client, due, amount], index) => (
            <Table.Row key={id} tblIsSelected={index === 1}>
              <Table.HeaderCell scope="row">{id}</Table.HeaderCell>
              <Table.Cell>{client}</Table.Cell>
              <Table.Cell>{due}</Table.Cell>
              <Table.Cell tblAlign="end">{amount}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Example>
    <RowSelectionExample />
    <Example title="Sortable lists">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <StagesExample aria-label="Invoice stages" initialStages={STAGES} />
        <StagesExample
          aria-label="مراحل الفاتورة"
          dir="rtl"
          lang="ar"
          initialStages={STAGES__RTL}
        />
      </Grid>
    </Example>
    <Example title="Scroll areas: the browser’s scrollbar, and one that shows on hover">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        {(['auto', 'hover'] as const).map((scrollbar) => (
          <CardBasic key={scrollbar} crdIsFlush>
            <ScrollArea
              scrScrollbar={scrollbar}
              spcType="p"
              spcScale="component"
              spcSize="sm"
              tabIndex={0}
              role="region"
              aria-label={`Activity (${scrollbar})`}
              style={{ maxBlockSize: '12rem' }}
            >
              <Stack layGapSize="sm">
                {[...OVERDUE_INVOICES, ...INVOICES].map(([id, client, due]) => (
                  <TextSection key={id} txtAs="p" txtSize="sm">
                    {id} was sent to {client}, due {due}
                  </TextSection>
                ))}
              </Stack>
            </ScrollArea>
          </CardBasic>
        ))}
      </Grid>
    </Example>
    <Example title="Table: labelled lines on a phone">
      <Table tblIsFramed tblStackedBelow="md" aria-label="Domains" lang="de">
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Domain</Table.HeaderCell>
            <Table.HeaderCell>Zertifikat gültig bis</Table.HeaderCell>
            <Table.HeaderCell>Bereitstellungsumgebung</Table.HeaderCell>
            <Table.HeaderCell tblAlign="end">Geprüft</Table.HeaderCell>
            <Table.HeaderCell>
              <span className="ms-visually-hidden">Aktionen</span>
            </Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {DOMAINS.map(({ name, certificate, target, checked }) => (
            <Table.Row key={name}>
              <Table.HeaderCell scope="row">{name}</Table.HeaderCell>
              <Table.Cell tblLabel="Zertifikat gültig bis">
                {certificate}
              </Table.Cell>
              <Table.Cell tblLabel="Bereitstellungsumgebung">
                {target}
              </Table.Cell>
              <Table.Cell tblAlign="end" tblLabel="Geprüft">
                {checked}
              </Table.Cell>
              <Table.Cell tblAlign="end">
                <Button btnSize="sm" aria-label={`${name} entfernen`}>
                  Entfernen
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Example>
    <Example title="Description list: a row each, divided, stacked">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <CardBasic>
          <DescriptionList>
            <DescriptionList.Item dlsTerm="Created">
              14 March 2025 by Olena Marchuk
            </DescriptionList.Item>
            <DescriptionList.Item dlsTerm="Status">
              <Badge srfTheme="success" srfVariant="soft" bdgSize="sm">
                Live
              </Badge>
            </DescriptionList.Item>
            <DescriptionList.Item dlsTerm="Branch">
              <Code>feat/payment-retry</Code>
            </DescriptionList.Item>
          </DescriptionList>
        </CardBasic>
        <CardBasic>
          <DescriptionList dlsLayout="stacked">
            <DescriptionList.Item dlsTerm="Plan">
              Team, renews on 1 January
            </DescriptionList.Item>
            <DescriptionList.Item dlsTerm="Region">
              Frankfurt (eu-central)
            </DescriptionList.Item>
          </DescriptionList>
        </CardBasic>
      </Grid>
      <CardBasic>
        <DescriptionList dlsIsDivided lang="de">
          <DescriptionList.Item dlsTerm="Umsatzsteuer-Identifikationsnummer">
            PL 123 456 78 90
          </DescriptionList.Item>
          <DescriptionList.Item dlsTerm="Webhook-URL">
            https://api.kolvane.example/hooks/v2/deployments/prj_4mT8vQ2xL0?signature=9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
          </DescriptionList.Item>
          <DescriptionList.Item dlsTerm="Rechnungsadresse">
            Hafen &amp; Söhne, Musterstraße 1, 12345 Musterstadt
          </DescriptionList.Item>
        </DescriptionList>
      </CardBasic>
    </Example>
    <Example title="Accordion in a card">
      <CardBasic crdIsFlush>
        <Accordion accDefaultOpenIds={['late']}>
          <Accordion.Item accId="late">
            <Accordion.Trigger>
              What happens when a client pays late?
            </Accordion.Trigger>
            <Accordion.Panel>
              They get a reminder after three days, and you get a note.
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item accId="currency">
            <Accordion.Trigger>
              Can I invoice in another currency?
            </Accordion.Trigger>
            <Accordion.Panel>
              Yes, at the rate of the day you send it.
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </CardBasic>
    </Example>
    <Example title="Meters and secrets">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <CardBasic>
          <Stack>
            <Meter
              mtrLabel="Invoices this month"
              mtrValue={41}
              mtrLimit={50}
              mtrLocale="en"
            />
            <Meter
              mtrLabel="Storage"
              mtrValue={1.2}
              mtrLimit={5}
              mtrFormatOptions={{ style: 'unit', unit: 'gigabyte' }}
              mtrLocale="en"
            />
          </Stack>
        </CardBasic>
        <CardBasic>
          <Stack>
            <SecretValue
              scvLabel="API key"
              scvOnReveal={() => 'rk_sample_9fQ2vL7xT0'}
            />
            <SecretValue
              scvLabel="Webhook signing key"
              scvOnReveal={() => 'whk_sample_Kd83nPz1'}
              scvHideAfterSeconds={null}
            />
          </Stack>
        </CardBasic>
      </Grid>
    </Example>
    <Example title="Timeline and avatars">
      <Timeline aria-label="Invoice INV-0412">
        <Timeline.Item
          tmlTitle="Paid"
          tmlTone="success"
          tmlTime="14 Jan, 09:12"
        >
          Bank transfer, € 4,280.00
        </Timeline.Item>
        <Timeline.Item tmlTitle="Opened" tmlTime="3 Jan, 16:40" />
        <Timeline.Item tmlTitle="Sent" tmlTime="3 Jan, 16:22" />
      </Timeline>
      <AvatarGroup aria-label="Team" avtMax={3}>
        <Avatar avtName="Olena Marchuk" />
        <Avatar avtName="Tomasz Wrona" />
        <Avatar avtName="Priya Raman" />
        <Avatar avtName="Jonas Lindqvist" />
      </AvatarGroup>
    </Example>
  </Stack>
);

export { DataSection };
