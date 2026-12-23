// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { at, click, render } from '../../../test/dom.js';
import { Progress } from '../Progress/index.mjs';
import { Skeleton } from '../Skeleton/index.mjs';
import { Table } from '../Table/index.mjs';

const html = (element: React.ReactElement) => renderToStaticMarkup(element);

let unmount: () => void = () => undefined;

afterEach(() => unmount());

describe('Table', () => {
  it('is a table in a scrolling wrapper, with the style modifiers', () => {
    const markup = html(
      <Table
        tblSize="sm"
        tblIsStriped
        tblIsStickyHeader
        aria-label="Invoices"
        tblWrapperProps={{ tabIndex: 0, style: { maxBlockSize: 320 } }}
      >
        <Table.Body>
          <Table.Row tblIsSelected>
            <Table.HeaderCell scope="row">INV-1</Table.HeaderCell>
            <Table.Cell tblAlign="end">42</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>,
    );

    expect(markup).toBe(
      '<div tabindex="0" style="max-block-size:320px" class="ms-table-wrapper">' +
        '<table role="table" class="ms-table ms-table--striped ms-table--sticky-header ms-table--size-sm" aria-label="Invoices">' +
        '<tbody role="rowgroup"><tr role="row" aria-selected="true">' +
        '<th role="rowheader" scope="row" class="ms-table__cell">INV-1</th>' +
        '<td role="cell" class="ms-table__cell ms-table__cell--align-end">42</td>' +
        '</tr></tbody></table></div>',
    );
  });

  it('the frame goes on the wrapper, never onto the table', () => {
    expect(html(<Table tblIsFramed />)).toBe(
      '<div class="ms-table-wrapper ms-table-wrapper--framed">' +
        '<table role="table" class="ms-table ms-table--size-base"></table></div>',
    );
  });

  it('header cells are column headers by default', () => {
    expect(html(<Table.HeaderCell>Name</Table.HeaderCell>)).toBe(
      '<th role="columnheader" scope="col" class="ms-table__cell">Name</th>',
    );
  });

  it('stacks below a breakpoint; a labelled cell says its column before its value', () => {
    expect(
      html(
        <Table tblStackedBelow="md">
          <Table.Body>
            <Table.Row>
              <Table.HeaderCell scope="row">INV-1</Table.HeaderCell>
              <Table.Cell tblLabel="Amount">0</Table.Cell>
              <Table.Cell tblLabel="Paid">{undefined}</Table.Cell>
              <Table.Cell>
                <button type="button">Remind</button>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>,
      ),
    ).toContain(
      '<table role="table" class="ms-table ms-table--size-base ms-table--stacked-below-md">' +
        '<tbody role="rowgroup"><tr role="row">' +
        '<th role="rowheader" scope="row" class="ms-table__cell">INV-1</th>' +
        '<td role="cell" class="ms-table__cell" data-label="Amount"><div class="ms-table__value">0</div></td>' +
        // NOTE: truly empty, so the CSS shows no label for nothing
        '<td role="cell" class="ms-table__cell" data-label="Paid"></td>' +
        '<td role="cell" class="ms-table__cell"><button type="button">Remind</button></td>',
    );
  });

  it('a selection cell is a named checkbox that says whether Shift was held', () => {
    const onCheckedChange = vi.fn();
    ({ unmount } = render(
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.SelectionHeaderCell tblIsIndeterminate />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.SelectionCell
              tblLabel="Select INV-1"
              tblIsChecked
              tblOnCheckedChange={onCheckedChange}
            />
          </Table.Row>
        </Table.Body>
      </Table>,
    ));

    const checkboxes = document.querySelectorAll('input');
    const all = at(checkboxes, 0);
    const row = at(checkboxes, 1);
    expect(all.closest('th')!.className).toBe(
      'ms-table__selection ms-table__cell',
    );
    expect(all.getAttribute('aria-label')).toBe('Select all');
    expect(all.checked).toBe(false);
    expect(all.indeterminate).toBe(true);
    expect(row.closest('td')!.className).toBe(
      'ms-table__selection ms-table__cell',
    );
    expect(row.getAttribute('aria-label')).toBe('Select INV-1');
    expect(row.checked).toBe(true);

    React.act(() => {
      row.dispatchEvent(
        new MouseEvent('click', { bubbles: true, shiftKey: true }),
      );
    });
    expect(onCheckedChange).toHaveBeenCalledWith(false, true);
  });

  it('a sortable header is a button; only the sorted column has aria-sort', () => {
    const onSort = vi.fn();
    ({ unmount } = render(
      <Table>
        <Table.Head>
          <Table.Row>
            <Table.SortableHeaderCell
              tblSortDirection="descending"
              tblOnSort={onSort}
            >
              Name
            </Table.SortableHeaderCell>
            <Table.SortableHeaderCell tblSortDirection={null}>
              Date
            </Table.SortableHeaderCell>
          </Table.Row>
        </Table.Head>
      </Table>,
    ));

    const headers = document.querySelectorAll('th');
    const name = at(headers, 0);
    const date = at(headers, 1);
    expect(name.getAttribute('aria-sort')).toBe('descending');
    expect(date.hasAttribute('aria-sort')).toBe(false);

    const button = name.querySelector('button')!;
    expect(button.className).toBe('ms-table__sort');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.textContent).toBe('Name');
    expect(
      button.querySelector('.ms-table__sort-icon')!.getAttribute('aria-hidden'),
    ).toBe('true');

    click(button);
    expect(onSort).toHaveBeenCalledTimes(1);
  });
});

describe('Skeleton', () => {
  it('is decorative, a rect by default', () => {
    expect(html(<Skeleton style={{ inlineSize: 120 }} />)).toBe(
      '<span aria-hidden="true" class="ms-skeleton ms-skeleton--variant-rect" style="inline-size:120px"></span>',
    );
  });

  it('renders text lines', () => {
    const markup = html(<Skeleton sklVariant="text" sklLines={3} />);

    expect(
      markup.startsWith('<span aria-hidden="true" class="ms-skeleton-lines">'),
    ).toBe(true);
    expect(markup.match(/ms-skeleton--variant-text/g)).toHaveLength(3);
  });

  it('takes the shape of its children, and shows them once loaded', () => {
    expect(html(<Skeleton sklIsLoading>Ada Lovelace</Skeleton>)).toContain(
      '>Ada Lovelace</span>',
    );
    expect(html(<Skeleton sklIsLoading={false}>Ada Lovelace</Skeleton>)).toBe(
      'Ada Lovelace',
    );
  });
});

describe('Progress', () => {
  it('is a progressbar filled to its value', () => {
    expect(
      html(
        <Progress
          aria-label="Upload"
          prgValue={30}
          prgMax={120}
          prgTone="success"
        />,
      ),
    ).toBe(
      '<div role="progressbar" aria-valuemin="0" aria-valuemax="120" aria-valuenow="30" ' +
        'class="ms-progress ms-progress--size-base ms-tone-success" ' +
        'style="--ms-progress-value:0.25" aria-label="Upload">' +
        '<span class="ms-progress__bar"></span></div>',
    );
  });

  it('clamps the value, and is indeterminate without one', () => {
    expect(html(<Progress prgValue={140} />)).toContain('aria-valuenow="100"');

    const markup = html(<Progress aria-label="Loading" />);
    expect(markup).not.toContain('aria-valuenow');
    expect(markup).toContain('ms-progress--indeterminate');
  });
});
