// Compiles and renders the display examples of docs/components.md (see `docs-examples.test.tsx`)
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { CodeBlock } from '../components/stateful/CodeBlock/index.mjs';
import { Menu } from '../components/stateful/Menu/index.mjs';
import { SelectionBar } from '../components/stateful/SelectionBar/index.mjs';
import { SortableList } from '../components/stateful/SortableList/index.mjs';
import { Button } from '../components/stateless/Button/index.mjs';
import { ButtonGroup } from '../components/stateless/ButtonGroup/index.mjs';
import { EmptyState } from '../components/stateless/EmptyState/index.mjs';
import { Fieldset } from '../components/stateless/Fieldset/index.mjs';
import { Badge } from '../elements/Badge/index.mjs';
import { CardBasic } from '../elements/CardBasic/index.mjs';
import { Checkbox } from '../elements/Choice/index.mjs';
import { DescriptionList } from '../elements/DescriptionList/index.mjs';
import { ScrollArea } from '../elements/ScrollArea/index.mjs';
import { HStack } from '../elements/Stack/index.mjs';
import { Table } from '../elements/Table/index.mjs';
import { useRowSelection } from '../hooks/index.mjs';

const Icon = () => <svg />;
const noop = () => undefined;

// The empty state examples' names
const Globe = Icon;
const CircleAlert = Icon;
const addDomain = noop;
const clearFilters = noop;
const retry = noop;
const query = 'Vlna';

it('the empty state examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <>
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
      <Table>
        <Table.Body>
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
        </Table.Body>
      </Table>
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
    </>,
  );

  expect(markup).toContain('role="status"');
  expect(markup).toContain('role="alert"');
});

// The description list example's names
const project = { createdAt: '14 March 2025' };

it('the description list example compiles and renders', () => {
  const markup = renderToStaticMarkup(
    <DescriptionList dlsIsDivided>
      <DescriptionList.Item dlsTerm="Created">
        {project.createdAt}
      </DescriptionList.Item>
      <DescriptionList.Item dlsTerm="Status">
        <Badge srfTheme="success" srfVariant="soft" bdgSize="sm">
          Live
        </Badge>
      </DescriptionList.Item>
    </DescriptionList>,
  );

  expect(markup).toContain(
    '<dd class="ms-description-list__value">14 March 2025</dd>',
  );
});

// The fieldset example's names
const errors: { topics?: string } = { topics: 'Choose at least one' };

it('the fieldset example compiles and renders', () => {
  const markup = renderToStaticMarkup(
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
    </Fieldset>,
  );

  expect(markup).toContain('>Choose at least one</p></fieldset>');
});

// The code block examples' names
const config = 'region = "fra"';
const highlight = (code: string) => <span className="token">{code}</span>;

it('the code block examples compile and render', () => {
  const markup = renderToStaticMarkup(
    <>
      <CodeBlock cdbCode="kolvane deploy --prod" cpyLabel="Copy the command" />
      <CodeBlock cdbTitle="kolvane.toml" cdbCode={config}>
        {highlight(config)}
      </CodeBlock>
    </>,
  );

  expect(markup).toContain('aria-label="Copy the command"');
  expect(markup).toContain('<span class="token">region = ');
});

// The button group example's names
const ChevronDown = Icon;
const deploy = noop;
const deployWithoutCache = noop;

it('the button group example compiles and renders', () => {
  const markup = renderToStaticMarkup(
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
    </ButtonGroup>,
  );

  expect(markup).toContain(
    '<div role="group" class="ms-button-group" aria-label="Deploy">',
  );
});

// The stacked table example's names
const deploys = [
  { id: 'dpl_7Kp1', message: 'Retry failed payments', branch: 'main' },
];

it('the stacked table example compiles and renders', () => {
  const markup = renderToStaticMarkup(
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
    </Table>,
  );

  expect(markup).toContain(
    'data-label="Branch"><div class="ms-table__value">main</div></td>',
  );
});

// The row selection example's names
const invoices = [{ id: 'INV-0412' }, { id: 'INV-0411' }];
const sendReminders = (ids: string[]) => ids.length;

const RowSelectionExample = () => {
  const selection = useRowSelection({ ids: invoices.map(({ id }) => id) });

  return (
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
        <Button
          btnSize="sm"
          onClick={() => sendReminders(selection.selectedIds)}
        >
          Send a reminder
        </Button>
      </SelectionBar>
    </div>
  );
};

it('the row selection example compiles and renders', () => {
  const markup = renderToStaticMarkup(<RowSelectionExample />);

  expect(markup).toContain('aria-label="Select INV-0412"');
  expect(markup).toContain('data-state="closed"');
});

it('the scroll area example compiles and renders', () => {
  expect(
    renderToStaticMarkup(
      <ScrollArea
        scrAs="main"
        scrAxis={{ base: 'none', lg: 'block' }}
        scrScrollbar="hover"
      >
        …
      </ScrollArea>,
    ),
  ).toContain('ms-scroll-area--axis-block@lg');
});

const SortableListExample = () => {
  const [stages, setStages] = React.useState([
    { id: 'draft', name: 'Draft' },
    { id: 'sent', name: 'Sent' },
  ]);

  return (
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
  );
};

it('the sortable list example compiles and renders', () => {
  const markup = renderToStaticMarkup(<SortableListExample />);

  expect(markup).toContain('aria-label="Stages"');
  expect(markup).toContain('aria-label="Move Draft"');
});
