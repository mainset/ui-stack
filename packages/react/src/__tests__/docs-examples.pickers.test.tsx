// Compiles and renders the tag, combobox, command palette and context menu examples of
// docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { Combobox } from '../components/stateful/Combobox/index.mjs';
import { CommandPalette } from '../components/stateful/CommandPalette/index.mjs';
import { ContextMenu } from '../components/stateful/ContextMenu/index.mjs';
import { Menu } from '../components/stateful/Menu/index.mjs';
import { Button } from '../components/stateless/Button/index.mjs';
import { Field } from '../components/stateless/Field/index.mjs';
import { Tag } from '../components/stateless/Tag/index.mjs';
import { MainSetProvider } from '../containers/MainSetContext/MainSetProvider.js';
import { useOverlay } from '../containers/index.mjs';
import { Cluster } from '../elements/Stack/index.mjs';
import { Table } from '../elements/Table/index.mjs';
import { useHotkey } from '../hooks/index.mjs';

// The tag example's names
const filters = [
  { id: 'env', label: 'Production' },
  { id: 'region', label: 'eu-central-1' },
];
const removeFilter = (id: string) => id;

it('the tag example compiles and renders', () => {
  const markup = renderToStaticMarkup(
    <Cluster layGapSize="xs">
      {filters.map((filter) => (
        <Tag key={filter.id} tagOnRemove={() => removeFilter(filter.id)}>
          {filter.label}
        </Tag>
      ))}
    </Cluster>,
  );

  expect(markup).toContain('>eu-central-1</span><button type="button"');
});

// The combobox examples' names
const regions = [
  { value: 'waw', label: 'Warsaw', description: '12 ms', group: 'Europe' },
  { value: 'fra', label: 'Frankfurt', description: '19 ms', group: 'Europe' },
  { value: 'iad', label: 'Ashburn', description: '98 ms', group: 'America' },
];
const members = [{ value: 'olena', label: 'Olena Marchuk' }];
const useRepositories = (
  text: string,
): { data?: { value: string; label: string }[]; isFetching: boolean } => ({
  isFetching: text !== '',
});

it('the combobox example compiles and renders', () => {
  const markup = renderToStaticMarkup(
    <Field fldLabel="Region" fldIsRequired>
      <Combobox name="region" cmbOptions={regions} cmbDefaultValue="fra" />
    </Field>,
  );

  expect(markup).toContain('role="combobox"');
  expect(markup).toContain('value="Frankfurt"');
  expect(markup).toContain('<input type="hidden" name="region" value="fra"/>');
});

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

function NotifyField() {
  const [notified, setNotified] = React.useState([
    'olena',
    'ops@kolvane.example',
  ]);

  return (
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
  );
}

it('the combobox examples with loaded and with several options compile and render', () => {
  expect(renderToStaticMarkup(<RepositoryField />)).toContain(
    'name="repository" value=""',
  );

  const markup = renderToStaticMarkup(<NotifyField />);
  expect(markup).toContain('>Olena Marchuk</span>');
  expect(markup).toContain('>ops@kolvane.example</span>');
});

// A router's link that takes `to`, as the docs wrap it
const Link = ({ to, ...props }: React.ComponentProps<'a'> & { to: string }) => (
  <a href={to} {...props} />
);
const AppLink = ({ href = '/', ...props }: React.ComponentProps<'a'>) => (
  <Link to={href} {...props} />
);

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

it('the command palette example compiles, and renders closed on a server', () => {
  const markup = renderToStaticMarkup(
    <MainSetProvider>
      <ConsoleSearch onDeploy={() => undefined} />
    </MainSetProvider>,
  );

  expect(markup).toContain('Search');
  expect(markup).not.toContain('role="dialog"');
});

// The context menu example's names
interface Deploy {
  id: string;
  message: string;
  previewUrl: string;
}
const redeploy = (deploy: Deploy) => deploy.id;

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

it('the context menu example compiles and renders its row', () => {
  const markup = renderToStaticMarkup(
    <Table>
      <Table.Body>
        <DeployRow
          deploy={{
            id: 'dpl_8Qv2',
            message: 'Keep the basket when a session expires',
            previewUrl: 'https://preview.kolvane.example/8qv2',
          }}
        />
      </Table.Body>
    </Table>,
  );

  expect(markup).toContain('<tr role="row" data-state="closed">');
  expect(markup).toContain('aria-label="Actions for dpl_8Qv2"');
});
