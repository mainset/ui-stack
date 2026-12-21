import type { ClassNameFromPropConfig } from '../../utils/index.mjs';
// NOTE: it's an `ms-table`, and reads the table's tokens
import '../table/table.constants.mjs';

/**
 * DNS records to publish (a domain's mail records, a custom domain's): `table.ms-table.ms-dns-records`,
 * one `tbody` row per record. Every cell holds a `__label` (its column's name, shown on narrow
 * screens only, where each record is a block of labelled rows) and a `__field`: a `__code` (a
 * mono name, or a value's `__code--value` that breaks anywhere) with its copy button, a type's
 * `__code` with an "Optional" `__marker`, or a status badge. A cell with nothing for its record
 * (no priority, no status) is an empty `td`. An empty list is one `td.__empty` row spanning the
 * columns.
 */
const DNS_RECORDS__CLASS_NAME_CONFIG = {
  baseClass: 'ms-dns-records',
  classNameDefinitionByPropName: {},
} as const satisfies ClassNameFromPropConfig;

export { DNS_RECORDS__CLASS_NAME_CONFIG };
