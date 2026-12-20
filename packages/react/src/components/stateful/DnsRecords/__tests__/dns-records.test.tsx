// @vitest-environment jsdom
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { allByRole, at, render } from '../../../../../test/dom.js';
import type { DnsRecord } from '../index.mjs';
import { DnsRecords } from '../index.mjs';

const writeText = vi.fn<(text: string) => Promise<void>>();

// NOTE: jsdom has no Clipboard API
const withClipboard = () =>
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
withClipboard();

// A DKIM key: one long word, no spaces to wrap at
const DKIM_KEY = `p=${'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQ'.repeat(12)}`;

const RECORDS: DnsRecord[] = [
  {
    type: 'MX',
    name: 'send',
    value: 'feedback.mail.example.com',
    priority: 10,
    status: 'verified',
  },
  {
    type: 'TXT',
    name: 'mail._domainkey',
    value: DKIM_KEY,
    status: 'pending',
  },
  {
    type: 'TXT',
    name: '_dmarc',
    value: 'v=DMARC1; p=none;',
    status: 'failed',
    isOptional: true,
  },
];

let unmount: () => void = () => undefined;

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset();
});

afterEach(() => {
  unmount();
  vi.useRealTimers();
  withClipboard();
});

function mount(element: React.ReactElement) {
  let container: HTMLElement;
  ({ container, unmount } = render(element));
  return container;
}

const headers = (root: Element) =>
  Array.from(root.querySelectorAll('thead th')).map((th) => th.textContent);
const rows = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLTableRowElement>('tbody > tr'));
const cells = (row: Element) => Array.from(row.querySelectorAll('td'));
const copyButtons = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('button'));

// The click handler awaits the clipboard: let that promise settle inside act()
const clickAndSettle = (target: HTMLElement) =>
  React.act(async () => {
    target.click();
  });

describe('DnsRecords', () => {
  it('is a framed table named "DNS records", one row per record', () => {
    const root = mount(<DnsRecords dnsRecords={RECORDS} />);

    const wrapper = root.firstElementChild!;
    expect(wrapper.className).toBe('ms-table-wrapper ms-table-wrapper--framed');
    const table = wrapper.querySelector('table')!;
    expect(table.className).toBe('ms-dns-records ms-table ms-table--size-base');
    expect(table.getAttribute('aria-label')).toBe('DNS records');
    expect(headers(root)).toEqual([
      'Type',
      'Name',
      'Value',
      'Priority',
      'Status',
    ]);
    expect(
      Array.from(root.querySelectorAll('thead th')).every(
        (th) => th.getAttribute('scope') === 'col',
      ),
    ).toBe(true);
    expect(rows(root)).toHaveLength(3);
  });

  it('gives each cell its column name, for narrow screens, and mono code a translator leaves alone', () => {
    const root = mount(<DnsRecords dnsRecords={RECORDS} />);

    expect(
      cells(at(rows(root), 0)).map(
        (cell) => cell.querySelector('.ms-dns-records__label')!.textContent,
      ),
    ).toEqual(['Type', 'Name', 'Value', 'Priority', 'Status']);
    const row = at(rows(root), 1);
    const codes = Array.from(row.querySelectorAll('code'));
    expect(codes.map((code) => code.textContent)).toEqual([
      'TXT',
      'mail._domainkey',
      DKIM_KEY,
    ]);
    // NOTE: only a value breaks anywhere: a type or a name keeps its column as wide as itself
    expect(codes.map((code) => code.className)).toEqual([
      'ms-dns-records__code',
      'ms-dns-records__code',
      'ms-dns-records__code ms-dns-records__code--value',
    ]);
    expect(codes.every((code) => code.getAttribute('translate') === 'no')).toBe(
      true,
    );
    // A long value is kept whole: the CSS wraps it, nothing cuts it
    expect(at(cells(row), 2).textContent).toContain(DKIM_KEY);
  });

  it('leaves a cell empty when its record has nothing for it, so no label stands alone', () => {
    const root = mount(
      <DnsRecords
        dnsRecords={[
          { type: 'MX', name: 'send', value: 'mx.example.com', priority: 0 },
          { type: 'TXT', name: '_dmarc', value: 'v=DMARC1;', status: 'failed' },
        ]}
      />,
    );
    const [mx, dmarc] = [at(rows(root), 0), at(rows(root), 1)];

    // NOTE: a priority of 0 is a priority
    expect(at(cells(mx), 3).textContent).toBe('Priority0');
    expect(at(cells(mx), 4).innerHTML).toBe('');
    expect(at(cells(dmarc), 3).innerHTML).toBe('');
    expect(at(cells(dmarc), 4).textContent).toBe('StatusFailed');
  });

  it('says the status in a word on a toned badge, and marks optional records in words', () => {
    const root = mount(<DnsRecords dnsRecords={RECORDS} />);

    const badges = rows(root).map((row) =>
      at(cells(row), 4).querySelector('.ms-surface')!,
    );
    expect(badges.map((badge) => badge.textContent)).toEqual([
      'Verified',
      'Pending',
      'Failed',
    ]);
    expect(
      badges.map((badge) => badge.className.match(/ms-tone-\w+/)![0]),
    ).toEqual(['ms-tone-success', 'ms-tone-warning', 'ms-tone-error']);
    expect(at(badges, 0).className).toContain('ms-surface--variant-soft');

    expect(
      rows(root).map(
        (row) =>
          row.querySelector('.ms-dns-records__marker')?.textContent ?? null,
      ),
    ).toEqual([null, null, 'Optional']);
    expect(at(cells(at(rows(root), 0)), 3).textContent).toBe('Priority10');
  });

  it('shows the priority and status columns only when a record has one', () => {
    const root = mount(
      <DnsRecords
        dnsRecords={[{ type: 'CNAME', name: 'www', value: 'example.com' }]}
      />,
    );

    expect(headers(root)).toEqual(['Type', 'Name', 'Value']);
    expect(cells(at(rows(root), 0))).toHaveLength(3);
  });

  it('names every copy button after its record', () => {
    const root = mount(<DnsRecords dnsRecords={RECORDS} />);

    expect(
      copyButtons(root).map((button) => button.getAttribute('aria-label')),
    ).toEqual([
      'Copy the name of the MX record send',
      'Copy the value of the MX record send',
      'Copy the name of the TXT record mail._domainkey',
      'Copy the value of the TXT record mail._domainkey',
      'Copy the name of the TXT record _dmarc',
      'Copy the value of the TXT record _dmarc',
    ]);
    // Icon buttons: the label is their name, not text beside the record
    expect(at(copyButtons(root), 0).textContent).toBe('');
  });

  it('copies a name or a value whole, says "Copied" for a moment, then resets', async () => {
    writeText.mockResolvedValue(undefined);
    const onCopy = vi.fn();
    const root = mount(<DnsRecords dnsRecords={RECORDS} cpyOnCopy={onCopy} />);

    const copyKey = at(copyButtons(root), 3);
    await clickAndSettle(copyKey);
    expect(writeText).toHaveBeenCalledWith(DKIM_KEY);
    expect(onCopy).toHaveBeenCalledWith(true);
    expect(copyKey.getAttribute('aria-label')).toBe('Copied');
    // Told to screen readers in the cell's own status, the others stay quiet
    expect(
      allByRole('status', root)
        .map((status) => status.textContent)
        .filter(Boolean),
    ).toEqual(['Copied']);

    await React.act(async () => vi.advanceTimersByTime(2000));
    expect(copyKey.getAttribute('aria-label')).toBe(
      'Copy the value of the TXT record mail._domainkey',
    );

    await clickAndSettle(at(copyButtons(root), 4));
    expect(writeText).toHaveBeenLastCalledWith('_dmarc');
  });

  it('says "Copy failed" without a Clipboard API, and never throws', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
    const onCopy = vi.fn();
    const root = mount(
      <DnsRecords
        dnsRecords={RECORDS}
        cpyOnCopy={onCopy}
        cpyFailedLabel="Select and copy it by hand"
      />,
    );

    const copyName = at(copyButtons(root), 0);
    await clickAndSettle(copyName);
    expect(onCopy).toHaveBeenCalledWith(false);
    expect(copyName.getAttribute('aria-label')).toBe(
      'Select and copy it by hand',
    );
  });

  it('says so when there are no records', () => {
    const root = mount(<DnsRecords dnsRecords={[]} />);

    expect(headers(root)).toEqual(['Type', 'Name', 'Value']);
    const empty = at(cells(at(rows(root), 0)), 0);
    expect(empty.className).toBe('ms-dns-records__empty ms-table__cell');
    expect(empty.colSpan).toBe(3);
    expect(empty.textContent).toBe('No records');
    expect(copyButtons(root)).toEqual([]);
  });

  it('takes translated labels', () => {
    const root = mount(
      <DnsRecords
        dnsRecords={RECORDS}
        dnsLabel="DNS-записи"
        dnsTypeLabel="Тип"
        dnsNameLabel="Ім’я"
        dnsValueLabel="Значення"
        dnsPriorityLabel="Пріоритет"
        dnsStatusLabel="Стан"
        dnsOptionalLabel="Необов’язковий"
        dnsGetStatusLabel={(status) => `status.${status}`}
        dnsGetCopyLabel={(field, record) => `Копіювати ${field} ${record.name}`}
      />,
    );

    expect(root.querySelector('table')!.getAttribute('aria-label')).toBe(
      'DNS-записи',
    );
    expect(headers(root)).toEqual([
      'Тип',
      'Ім’я',
      'Значення',
      'Пріоритет',
      'Стан',
    ]);
    expect(root.querySelector('.ms-dns-records__marker')!.textContent).toBe(
      'Необов’язковий',
    );
    expect(
      at(cells(at(rows(root), 0)), 4).querySelector('.ms-surface')!.textContent,
    ).toBe('status.verified');
    expect(at(copyButtons(root), 0).getAttribute('aria-label')).toBe(
      'Копіювати name send',
    );

    unmount();
    const empty = mount(
      <DnsRecords dnsRecords={[]} dnsEmptyLabel="Записів немає" />,
    );
    expect(empty.querySelector('td')!.textContent).toBe('Записів немає');
  });

  it('renders on the server without touching the clipboard', () => {
    const markup = renderToStaticMarkup(<DnsRecords dnsRecords={RECORDS} />);

    expect(markup).toContain(
      '<code class="ms-dns-records__code" translate="no">_dmarc</code>',
    );
    expect(writeText).not.toHaveBeenCalled();
  });
});
