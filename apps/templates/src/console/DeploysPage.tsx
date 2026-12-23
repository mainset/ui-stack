import { Alert, Button, Menu, Pagination } from '@mainset/react/components';
import {
  Badge,
  Cluster,
  Code,
  Container,
  HStack,
  Heading,
  Input,
  Select,
  Stack,
  Table,
  TextSection,
} from '@mainset/react/elements';
import { Ellipsis, GitBranch } from 'lucide-react';
import React from 'react';

import type { Deploy, DeployStatus } from './console.data';
import { DEPLOYS, SERVICES } from './console.data';

const STATUS__LABEL_AND_TONE = {
  live: ['Live', 'success'],
  building: ['Building', 'info'],
  queued: ['Queued', 'muted'],
  failed: ['Failed', 'error'],
  superseded: ['Superseded', 'muted'],
} as const satisfies Record<DeployStatus, readonly [string, string]>;

const DeployRow = ({ deploy }: { deploy: Deploy }) => {
  const [label, tone] = STATUS__LABEL_AND_TONE[deploy.status];

  return (
    <Table.Row>
      <Table.HeaderCell scope="row">
        <Stack layGapSize="xs">
          <TextSection txtSize="sm" txtWeight="medium">
            {deploy.message}
          </TextSection>
          <TextSection txtSize="xs" txtColor="muted">
            {deploy.service} · {deploy.author}
          </TextSection>
        </Stack>
      </Table.HeaderCell>
      <Table.Cell>
        <Badge bdgSize="sm" srfVariant="soft" srfTheme={tone}>
          {label}
        </Badge>
      </Table.Cell>
      <Table.Cell>{deploy.environment}</Table.Cell>
      <Table.Cell>
        <HStack layGapSize="xs">
          <GitBranch aria-hidden size={14} />
          <Code>{deploy.branch}</Code>
        </HStack>
      </Table.Cell>
      <Table.Cell tblAlign="end">{deploy.duration}</Table.Cell>
      <Table.Cell tblAlign="end">{deploy.createdAt}</Table.Cell>
      <Table.Cell tblAlign="end">
        <Menu mnuAlign="end">
          <Menu.Trigger>
            <Button
              btnIsIcon
              btnSize="sm"
              srfVariant="ghost"
              srfTheme="base"
              aria-label={`Actions for ${deploy.id}`}
            >
              <Ellipsis aria-hidden />
            </Button>
          </Menu.Trigger>
          <Menu.List>
            <Menu.Item>View logs</Menu.Item>
            <Menu.Item>Redeploy</Menu.Item>
            <Menu.Item>Copy the preview URL</Menu.Item>
            <Menu.Separator />
            <Menu.Item mnuTone="error">Cancel deploy</Menu.Item>
          </Menu.List>
        </Menu>
      </Table.Cell>
    </Table.Row>
  );
};

const DeploysPage = () => {
  const [page, setPage] = React.useState(1);
  const [service, setService] = React.useState('');
  const deploys = DEPLOYS.filter(
    (deploy) => !service || deploy.service === service,
  );

  return (
    <Container ctnSize="xl" spcType="pv" spcScale="block" spcSize="xs">
      <Stack layGapSize="base">
        <HStack layJustify="space-between" flxWrap="wrap">
          <Stack layGapSize="xs">
            <Heading hAs="h1">Deploys</Heading>
            <TextSection txtAs="p" txtColor="muted">
              Every release of this project, newest first.
            </TextSection>
          </Stack>
          <Cluster layGapSize="sm">
            <Button>Deploy settings</Button>
            <Button srfVariant="solid">Deploy</Button>
          </Cluster>
        </HStack>

        <Cluster layGapSize="sm">
          <div style={{ inlineSize: '18rem', maxInlineSize: '100%' }}>
            <Input
              type="search"
              aria-label="Search deploys"
              placeholder="Search by message or commit"
            />
          </div>
          <div style={{ inlineSize: '11rem' }}>
            <Select
              aria-label="Service"
              value={service}
              onChange={(event) => setService(event.target.value)}
            >
              <option value="">All services</option>
              {SERVICES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </Select>
          </div>
        </Cluster>

        <Table tblIsFramed tblIsHoverable aria-label="Deploys">
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell>Release</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell>Environment</Table.HeaderCell>
              <Table.HeaderCell>Branch</Table.HeaderCell>
              <Table.HeaderCell tblAlign="end">Duration</Table.HeaderCell>
              <Table.SortableHeaderCell
                tblAlign="end"
                tblSortDirection="descending"
                tblOnSort={() => undefined}
              >
                Started
              </Table.SortableHeaderCell>
              <Table.HeaderCell>
                <span className="ms-visually-hidden">Actions</span>
              </Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {deploys.map((deploy) => (
              <DeployRow key={deploy.id} deploy={deploy} />
            ))}
          </Table.Body>
        </Table>

        <HStack layJustify="space-between" flxWrap="wrap">
          <TextSection txtSize="sm" txtColor="muted">
            {deploys.length} of 142 deploys
          </TextSection>
          <Pagination
            pgnPage={page}
            pgnPageCount={21}
            pgnOnPageChange={setPage}
            pgnSize="sm"
          />
        </HStack>

        <Alert srfTheme="info">No scheduled deploys yet.</Alert>
      </Stack>
    </Container>
  );
};

export { DeploysPage };
