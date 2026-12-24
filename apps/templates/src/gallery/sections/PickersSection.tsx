import {
  Button,
  Combobox,
  Dialog,
  Field,
  Tag,
} from '@mainset/react/components';
import { useOverlay } from '@mainset/react/containers';
import { Cluster, Grid, Input, Select, Stack } from '@mainset/react/elements';
import { Box, Cpu, FolderGit2, Moon, Zap } from 'lucide-react';
import React from 'react';

import { Example } from '../Example';

const FILTERS = [
  'Production',
  'eu-central-1',
  'Failed deploys',
  'Abrechnungszeitraum: laufendes Geschäftsjahr',
];

const TagExample = () => {
  const [filters, setFilters] = React.useState(FILTERS);

  return (
    <Example title="Tags">
      <Cluster layGapSize="xs">
        {filters.map((filter) => (
          <Tag
            key={filter}
            title={filter}
            tagOnRemove={() =>
              setFilters(filters.filter((other) => other !== filter))
            }
          >
            {filter}
          </Tag>
        ))}
      </Cluster>
      <Cluster layGapSize="xs">
        <Tag tagSize="sm">node 22</Tag>
        <Tag tagSize="sm">pnpm</Tag>
        <Tag tagSize="sm" tagOnRemove={() => undefined}>
          Small
        </Tag>
      </Cluster>
    </Example>
  );
};

const REGIONS = [
  {
    value: 'waw',
    label: 'Warsaw',
    description: 'eu-central-2 · 12 ms',
    group: 'Europe',
  },
  {
    value: 'fra',
    label: 'Frankfurt',
    description: 'eu-central-1 · 19 ms',
    group: 'Europe',
  },
  {
    value: 'mma',
    label: 'Malmö',
    description: 'eu-north-1 · 27 ms',
    group: 'Europe',
  },
  {
    value: 'iad',
    label: 'Ashburn, Virginia',
    description: 'us-east-1 · 98 ms',
    group: 'North America',
  },
  {
    value: 'yul',
    label: 'Montréal',
    description: 'No room until March',
    group: 'North America',
    isDisabled: true,
  },
];

const MEMBERS = [
  {
    value: 'olena',
    label: 'Olena Marchuk',
    description: 'olena@kolvane.example',
  },
  {
    value: 'tomasz',
    label: 'Tomasz Wrona',
    description: 'tomasz@kolvane.example',
  },
  {
    value: 'priya',
    label: 'Priya Raman',
    description: 'priya@kolvane.example',
  },
  {
    value: 'jonas',
    label: 'Jonas Lindqvist',
    description: 'jonas@kolvane.example',
  },
  {
    value: 'finance',
    label: 'Buchhaltung und Rechnungswesen (Hafen & Söhne)',
    description: 'rechnungen@hafen-soehne.example',
  },
];

const RUNTIMES = [
  { value: 'edge', label: 'Edge', icon: <Zap /> },
  { value: 'node', label: 'Node.js 22', icon: <Box /> },
  { value: 'gpu', label: 'GPU', icon: <Cpu /> },
  { value: 'cron', label: 'Scheduled', icon: <Moon /> },
];

const REPOSITORIES = [
  'storefront',
  'storefront-admin',
  'billing-api',
  'billing-worker',
  'docs',
  'mail-templates',
  'status-page',
].map((repository) => ({
  value: repository,
  label: `kolvane/${repository}`,
  icon: <FolderGit2 />,
}));

const combine = (starts: string[], ends: string[]) =>
  starts.flatMap((start) => ends.map((end) => start + end));

// 1,000 of them: about the most a list should hold before the app looks them up instead
const DOMAINS = combine(
  combine(
    'atelier bakery canal dental ferry garden harbor island juniper kiosk'.split(
      ' ',
    ),
    '-berlin -gdansk -kyiv -lyon -malmo -oslo -porto -riga -vilnius -wien'.split(
      ' ',
    ),
  ),
  '.app .cafe .com .coop .dev .eu .io .net .org .shop'.split(' '),
).map((domain) => ({ value: domain, label: domain }));

/** Finds repositories as the Git provider's API would, half a second later */
const RepositoryField = () => {
  const [text, setText] = React.useState('');
  const [found, setFound] = React.useState(REPOSITORIES);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    if (!isLoading) return;
    const timeoutId = setTimeout(() => {
      setFound(REPOSITORIES.filter(({ label }) => label.includes(text)));
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [isLoading, text]);

  return (
    <Field fldLabel="Repository" fldHint="Looked up as you type.">
      <Combobox
        cmbOptions={found}
        cmbFilter={null}
        cmbInputValue={text}
        cmbOnInputChange={(nextText) => {
          setText(nextText);
          setIsLoading(true);
        }}
        cmbIsLoading={isLoading}
        cmbPlaceholder="kolvane/…"
      />
    </Field>
  );
};

const ComboboxExample = () => (
  <Example title="Combobox">
    <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
      <Field fldLabel="Region" fldHint="Close to most of your visitors.">
        <Combobox
          name="region"
          cmbOptions={REGIONS}
          cmbDefaultValue="fra"
          cmbIsClearable
        />
      </Field>
      <Field fldLabel="Domain" fldIsRequired>
        <Combobox
          name="domain"
          cmbOptions={DOMAINS}
          cmbPlaceholder="Find one of 1,000"
        />
      </Field>
      <Field fldLabel="Notify" fldHint="They get an email when a deploy fails.">
        <Combobox
          name="notify"
          cmbIsMultiple
          cmbOptions={MEMBERS}
          cmbDefaultValue={['olena', 'priya', 'finance']}
          cmbAllowsCustomValue
          cmbIsClearable
        />
      </Field>
      <Field fldLabel="Runtime">
        <Combobox
          name="runtime"
          cmbIsSearchable={false}
          cmbOptions={RUNTIMES}
          cmbDefaultValue="node"
        />
      </Field>
      <RepositoryField />
      <Field fldLabel="Reviewers" fldError="Choose at least one person.">
        <Combobox
          cmbIsMultiple
          cmbOptions={MEMBERS}
          cmbPlaceholder="Name or email"
        />
      </Field>
    </Grid>
  </Example>
);

const SIZES = ['xs', 'sm', 'base', 'lg', 'xl'] as const;

const ComboboxStates = () => (
  <Example title="Beside the native fields, by size and state">
    {SIZES.map((size) => (
      <Grid key={size} grdColumns={{ base: 2, sm: 4 }} layGapSize="sm">
        <Input ctlSize={size} defaultValue="Frankfurt" aria-label="Input" />
        <Select ctlSize={size} aria-label="Select">
          <option>Frankfurt</option>
        </Select>
        <Combobox
          ctlSize={size}
          aria-label="Combobox"
          cmbOptions={REGIONS}
          cmbDefaultValue="fra"
        />
        <Combobox
          ctlSize={size}
          aria-label="Several"
          cmbIsMultiple
          cmbOptions={REGIONS}
          cmbDefaultValue={['fra']}
        />
      </Grid>
    ))}
    <Grid grdColumns={{ base: 2, sm: 4 }} layGapSize="sm">
      <Select disabled aria-label="Disabled select">
        <option>Frankfurt</option>
      </Select>
      <Combobox
        disabled
        aria-label="Disabled"
        cmbOptions={REGIONS}
        cmbDefaultValue="fra"
      />
      <Input readOnly defaultValue="Frankfurt" aria-label="Read-only input" />
      <Combobox
        readOnly
        aria-label="Read-only"
        cmbOptions={REGIONS}
        cmbDefaultValue="fra"
      />
    </Grid>
  </Example>
);

const MOVE__DIALOG_ID = 'gallery-move';

const ComboboxInDialog = () => {
  const moveDialog = useOverlay(MOVE__DIALOG_ID);

  return (
    <Example title="In a dialog">
      <Cluster>
        <Button onClick={moveDialog.open}>Move the service</Button>
      </Cluster>
      <Dialog dlgId={MOVE__DIALOG_ID} dlgSize="sm">
        <Dialog.Header>
          <Dialog.Title>Move billing-api</Dialog.Title>
          <Dialog.CloseButton />
        </Dialog.Header>
        <Dialog.Body>
          <Field fldLabel="New region" fldHint="Takes about four minutes.">
            <Combobox cmbOptions={REGIONS} cmbPlaceholder="Choose a region" />
          </Field>
        </Dialog.Body>
        <Dialog.Footer>
          <Button onClick={moveDialog.close}>Cancel</Button>
          <Button srfVariant="solid">Move</Button>
        </Dialog.Footer>
      </Dialog>
    </Example>
  );
};

const PickersSection = () => (
  <Stack layGapSize="lg">
    <TagExample />
    <ComboboxExample />
    <ComboboxStates />
    <ComboboxInDialog />
  </Stack>
);

export { PickersSection };
