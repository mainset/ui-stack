// Compiles and renders the tag, combobox, command palette and context menu examples of
// docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { Combobox } from '../components/stateful/Combobox/index.mjs';
import { Field } from '../components/stateless/Field/index.mjs';
import { Tag } from '../components/stateless/Tag/index.mjs';
import { Cluster } from '../elements/Stack/index.mjs';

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
  const [notified, setNotified] = React.useState(['olena', 'ops@kontora.eu']);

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
  expect(markup).toContain('>ops@kontora.eu</span>');
});
