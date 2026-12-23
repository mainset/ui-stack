import { Tag } from '@mainset/react/components';
import { Cluster, Stack } from '@mainset/react/elements';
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

const PickersSection = () => (
  <Stack layGapSize="lg">
    <TagExample />
  </Stack>
);

export { PickersSection };
