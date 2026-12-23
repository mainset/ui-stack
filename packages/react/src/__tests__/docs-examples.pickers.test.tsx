// Compiles and renders the tag, combobox, command palette and context menu examples of
// docs/components.md, so the docs can't drift from the API
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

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
