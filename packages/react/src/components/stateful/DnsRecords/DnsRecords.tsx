'use client';

import type { Tone } from '@mainset/ui-core';
import { DNS_RECORDS__CLASS_NAME_CONFIG, cnx } from '@mainset/ui-core';
import React from 'react';

import { Badge } from '../../../elements/Badge/index.mjs';
import type { TableProps } from '../../../elements/Table/index.mjs';
import { Table } from '../../../elements/Table/index.mjs';
import type { CopyButtonProps } from '../CopyButton/index.mjs';
import { CopyButton } from '../CopyButton/index.mjs';

const { baseClass: DNS_RECORDS } = DNS_RECORDS__CLASS_NAME_CONFIG;

/** What the last check found at the DNS host */
type DnsRecordStatus = 'pending' | 'verified' | 'failed';

/** A record to publish at the DNS host */
interface DnsRecord {
  /** e.g. `TXT`, `CNAME`, `MX` */
  type: string;
  /** The host it's for, as the DNS host asks for it: `send`, `@`, `resend._domainkey` */
  name: string;
  /** What it holds */
  value: string;
  /** An MX record's priority: the column shows when any record has one */
  priority?: number | undefined;
  /** What the last check found: the column shows when any record has one */
  status?: DnsRecordStatus | undefined;
  /** Not needed for it to work (a DMARC policy, say): marked "Optional", in words */
  isOptional?: boolean | undefined;
}

/** The cells with a copy button */
type DnsRecordsCopyField = 'name' | 'value';

type DnsRecordsProps = Omit<TableProps, 'children'> &
  Pick<CopyButtonProps, 'cpyCopiedLabel' | 'cpyFailedLabel' | 'cpyOnCopy'> & {
    /** The records, in the order to publish them */
    dnsRecords: readonly DnsRecord[];
    /** The table's accessible name @default 'DNS records' */
    dnsLabel?: string | undefined;
    /** @default 'Type' */
    dnsTypeLabel?: string | undefined;
    /** @default 'Name' */
    dnsNameLabel?: string | undefined;
    /** @default 'Value' */
    dnsValueLabel?: string | undefined;
    /** @default 'Priority' */
    dnsPriorityLabel?: string | undefined;
    /** @default 'Status' */
    dnsStatusLabel?: string | undefined;
    /** The marker of a record that isn't needed @default 'Optional' */
    dnsOptionalLabel?: string | undefined;
    /** Shown instead of the rows when there are none @default 'No records' */
    dnsEmptyLabel?: React.ReactNode;
    /** A status's word on its badge @default 'Pending' · 'Verified' · 'Failed' */
    dnsGetStatusLabel?: ((status: DnsRecordStatus) => string) | undefined;
    /**
     * A copy button's accessible name: every one in the table must differ, so name the record
     * @default (field, record) => `Copy the ${field} of the ${record.type} record ${record.name}`
     */
    dnsGetCopyLabel?:
      ((field: DnsRecordsCopyField, record: DnsRecord) => string) | undefined;
  };

const STATUS_LABEL__BY_STATUS: Record<DnsRecordStatus, string> = {
  pending: 'Pending',
  verified: 'Verified',
  failed: 'Failed',
};

// NOTE: the badge says the status in a word too: the color only adds to it
const TONE__BY_STATUS: Record<DnsRecordStatus, Tone> = {
  pending: 'warning',
  verified: 'success',
  failed: 'error',
};

const defaultStatusLabel = (status: DnsRecordStatus) =>
  STATUS_LABEL__BY_STATUS[status];

const defaultCopyLabel = (field: DnsRecordsCopyField, record: DnsRecord) =>
  `Copy the ${field} of the ${record.type} record ${record.name}`;

/**
 * A cell: its column's name (shown on narrow screens, where the header row is hidden) and content.
 * Without content (no priority, no status) it's empty: a narrow screen shows no label for nothing
 */
function DnsRecordsCell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Table.Cell>
      {children !== undefined && children !== null && children !== false && (
        <>
          <span className={`${DNS_RECORDS}__label`}>{label}</span>
          <div className={`${DNS_RECORDS}__field`}>{children}</div>
        </>
      )}
    </Table.Cell>
  );
}

/**
 * The DNS records a person has to publish at their DNS host (a domain's mail records, a custom
 * domain): one row per record with its type, name, value, and, when any record has them, its
 * priority and status. Names and values are mono, never cut (a long value breaks anywhere), and
 * each has a copy button that says "Copied" for a moment. A status is a badge with a word, an optional record says
 * "Optional". On narrow screens each record is a block of labelled rows. A framed `Table`: its
 * props (`tblSize`, `tblIsFramed`…) work here too.
 *
 * @example
 * <DnsRecords dnsRecords={domain.records} dnsGetStatusLabel={(status) => t(`dns.${status}`)} />
 */
function DnsRecords({
  dnsRecords,
  dnsLabel = 'DNS records',
  dnsTypeLabel = 'Type',
  dnsNameLabel = 'Name',
  dnsValueLabel = 'Value',
  dnsPriorityLabel = 'Priority',
  dnsStatusLabel = 'Status',
  dnsOptionalLabel = 'Optional',
  dnsEmptyLabel = 'No records',
  dnsGetStatusLabel = defaultStatusLabel,
  dnsGetCopyLabel = defaultCopyLabel,
  cpyCopiedLabel,
  cpyFailedLabel,
  cpyOnCopy,
  tblIsFramed = true,

  className,
  ...props
}: DnsRecordsProps) {
  const hasPriority = dnsRecords.some(
    (record) => record.priority !== undefined,
  );
  const hasStatus = dnsRecords.some((record) => record.status !== undefined);
  const columnCount = 3 + Number(hasPriority) + Number(hasStatus);

  const copyable = (field: DnsRecordsCopyField, record: DnsRecord) => (
    <>
      {/* NOTE: `translate="no"`: a page translator must never rewrite a record */}
      <code
        className={cnx(
          `${DNS_RECORDS}__code`,
          field === 'value' && `${DNS_RECORDS}__code--value`,
        )}
        translate="no"
      >
        {record[field]}
      </code>
      <CopyButton
        cpyText={record[field]}
        cpyLabel={dnsGetCopyLabel(field, record)}
        cpyCopiedLabel={cpyCopiedLabel}
        cpyFailedLabel={cpyFailedLabel}
        cpyOnCopy={cpyOnCopy}
        btnIsIcon
        btnSize="sm"
        srfVariant="ghost"
      />
    </>
  );

  return (
    <Table
      aria-label={dnsLabel}
      tblIsFramed={tblIsFramed}
      className={cnx(className, DNS_RECORDS)}
      {...props}
    >
      <Table.Head>
        <Table.Row>
          <Table.HeaderCell>{dnsTypeLabel}</Table.HeaderCell>
          <Table.HeaderCell>{dnsNameLabel}</Table.HeaderCell>
          <Table.HeaderCell>{dnsValueLabel}</Table.HeaderCell>
          {hasPriority && (
            <Table.HeaderCell>{dnsPriorityLabel}</Table.HeaderCell>
          )}
          {hasStatus && <Table.HeaderCell>{dnsStatusLabel}</Table.HeaderCell>}
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {dnsRecords.length === 0 && (
          <Table.Row>
            <Table.Cell
              className={`${DNS_RECORDS}__empty`}
              colSpan={columnCount}
            >
              {dnsEmptyLabel}
            </Table.Cell>
          </Table.Row>
        )}
        {dnsRecords.map((record) => (
          <Table.Row key={`${record.type} ${record.name} ${record.value}`}>
            <DnsRecordsCell label={dnsTypeLabel}>
              <code className={`${DNS_RECORDS}__code`} translate="no">
                {record.type}
              </code>
              {record.isOptional && (
                <span className={`${DNS_RECORDS}__marker`}>
                  {dnsOptionalLabel}
                </span>
              )}
            </DnsRecordsCell>
            <DnsRecordsCell label={dnsNameLabel}>
              {copyable('name', record)}
            </DnsRecordsCell>
            <DnsRecordsCell label={dnsValueLabel}>
              {copyable('value', record)}
            </DnsRecordsCell>
            {hasPriority && (
              <DnsRecordsCell label={dnsPriorityLabel}>
                {record.priority}
              </DnsRecordsCell>
            )}
            {hasStatus && (
              <DnsRecordsCell label={dnsStatusLabel}>
                {record.status && (
                  <Badge
                    bdgSize="sm"
                    srfVariant="soft"
                    srfTheme={TONE__BY_STATUS[record.status]}
                  >
                    {dnsGetStatusLabel(record.status)}
                  </Badge>
                )}
              </DnsRecordsCell>
            )}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}

export { DnsRecords };
export type {
  DnsRecord,
  DnsRecordStatus,
  DnsRecordsCopyField,
  DnsRecordsProps,
};
