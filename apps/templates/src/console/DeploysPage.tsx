import { PageHeader } from '@mainset/react/blocks';
import {
  Button,
  ContextMenu,
  EmptyState,
  InputGroup,
  Menu,
  Pagination,
} from '@mainset/react/components';
import {
  Badge,
  CardBasic,
  Code,
  Container,
  Grid,
  HStack,
  Input,
  Select,
  Stack,
  Table,
  TextSection,
} from '@mainset/react/elements';
import { Ellipsis, Search } from 'lucide-react';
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

// The "…" button of a row and a right-click on the row open the same menu
const DeployActions = ({ deploy }: { deploy: Deploy }) => (
  <Menu.List aria-label={`Actions for ${deploy.id}`}>
    <Menu.Item>View logs</Menu.Item>
    <Menu.Item>Redeploy</Menu.Item>
    <Menu.Item>Copy the preview URL</Menu.Item>
    <Menu.Separator />
    <Menu.Item mnuTone="error">Cancel deploy</Menu.Item>
  </Menu.List>
);

const DeployRow = ({ deploy }: { deploy: Deploy }) => {
  const [label, tone] = STATUS__LABEL_AND_TONE[deploy.status];

  return (
    <ContextMenu>
      <ContextMenu.Trigger>
        <Table.Row>
          <Table.HeaderCell scope="row">
            <TextSection txtAs="div" txtSize="sm" txtWeight="medium">
              {deploy.message}
            </TextSection>
            <TextSection
              txtAs="div"
              txtSize="xs"
              txtColor="muted"
              txtWeight="normal"
            >
              {deploy.service} · {deploy.author}
            </TextSection>
          </Table.HeaderCell>
          <Table.Cell tblLabel="Status">
            <Badge bdgSize="sm" srfVariant="soft" srfTheme={tone}>
              {label}
            </Badge>
          </Table.Cell>
          <Table.Cell tblLabel="Environment">{deploy.environment}</Table.Cell>
          <Table.Cell tblLabel="Branch">
            <TextSection txtAs="div" txtWrap="nowrap">
              <Code>{deploy.branch}</Code>
            </TextSection>
          </Table.Cell>
          <Table.Cell tblAlign="end" tblLabel="Duration">
            {deploy.duration}
          </Table.Cell>
          <Table.Cell tblAlign="end" tblLabel="Started">
            {deploy.createdAt}
          </Table.Cell>
          <Table.Cell tblAlign="end">
            <Menu mnuAlign="end">
              <Menu.Trigger>
                <Button
                  btnIsIcon
                  btnSize="sm"
                  aria-label={`Actions for ${deploy.id}`}
                >
                  <Ellipsis aria-hidden />
                </Button>
              </Menu.Trigger>
              <DeployActions deploy={deploy} />
            </Menu>
          </Table.Cell>
        </Table.Row>
      </ContextMenu.Trigger>
      <DeployActions deploy={deploy} />
    </ContextMenu>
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
        <PageHeader
          blPghTitle="Deploys"
          blPghActions={
            <>
              <Button>Deploy settings</Button>
              <Button srfVariant="solid">Deploy</Button>
            </>
          }
        >
          Every release of this project, newest first.
        </PageHeader>

        <Grid grdColumns={12} layGapSize="sm">
          <Grid.Item grdColSpan={{ base: 12, sm: 6, lg: 4 }}>
            <InputGroup ingStart={<Search aria-hidden />}>
              <Input
                type="search"
                aria-label="Search deploys"
                placeholder="Search by message or commit"
              />
            </InputGroup>
          </Grid.Item>
          <Grid.Item grdColSpan={{ base: 12, sm: 4, lg: 2 }}>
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
          </Grid.Item>
        </Grid>

        <Table
          tblIsFramed
          tblIsHoverable
          tblStackedBelow="lg"
          aria-label="Deploys"
        >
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

        <CardBasic crdIsFlush>
          <EmptyState
            empSize="sm"
            empTitle="No scheduled deploys"
            empActions={<Button btnSize="sm">Schedule one</Button>}
          >
            Pick a time, and the release goes out while you sleep.
          </EmptyState>
        </CardBasic>
      </Stack>
    </Container>
  );
};

export { DeploysPage };
