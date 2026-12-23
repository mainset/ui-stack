// Compiles and renders the display examples of docs/components.md (see `docs-examples.test.tsx`)
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';

import { Button } from '../components/stateless/Button/index.mjs';
import { EmptyState } from '../components/stateless/EmptyState/index.mjs';
import { Table } from '../elements/Table/index.mjs';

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
