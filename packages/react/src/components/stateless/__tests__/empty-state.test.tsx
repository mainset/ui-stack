import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EmptyState } from '../EmptyState/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

describe('EmptyState', () => {
  it('is a title alone, or with an icon, a text and actions', () => {
    expect(html(<EmptyState empTitle="No domains yet" />)).toBe(
      '<div class="ms-empty-state ms-empty-state--size-base">' +
        '<p class="ms-empty-state__title">No domains yet</p></div>',
    );

    expect(
      html(
        <EmptyState
          empSize="sm"
          empTitle="No domains yet"
          empTitleAs="h2"
          empIcon={<svg />}
          empActions={<button type="button">Add a domain</button>}
          className="domains"
        >
          Add the address your customers will type.
        </EmptyState>,
      ),
    ).toBe(
      '<div class="domains ms-empty-state ms-empty-state--size-sm">' +
        '<span class="ms-empty-state__icon" aria-hidden="true"><svg></svg></span>' +
        '<h2 class="ms-empty-state__title">No domains yet</h2>' +
        '<div class="ms-empty-state__description">Add the address your customers will type.</div>' +
        '<div class="ms-empty-state__actions"><button type="button">Add a domain</button></div>' +
        '</div>',
    );
  });

  it('a failed load is an alert, the tone on the icon only', () => {
    const markup = html(
      <EmptyState
        srfTheme="error"
        empIcon={<svg />}
        empTitle="Couldn’t load the invoices"
      />,
    );

    expect(markup).toContain(
      '<div role="alert" class="ms-empty-state ms-empty-state--size-base">',
    );
    expect(markup).toContain(
      'class="ms-empty-state__icon ms-empty-state__icon--toned ms-tone-error"',
    );
  });

  it('other tones say nothing by themselves; a role of its own wins', () => {
    expect(
      html(<EmptyState srfTheme="success" empTitle="All caught up" />),
    ).not.toContain('role=');
    expect(
      html(<EmptyState role="status" srfTheme="error" empTitle="Nothing" />),
    ).toContain('role="status"');
  });
});
