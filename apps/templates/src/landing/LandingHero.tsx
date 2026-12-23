import { Button, CopyButton } from '@mainset/react/components';
import {
  Badge,
  Cluster,
  Code,
  Container,
  HStack,
  Heading,
  Stack,
  Table,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

import { DEPLOYS } from '../console/console.data';

const COMMAND = 'npx kontora deploy';

const STATUS__TONES = {
  live: 'success',
  building: 'info',
  queued: 'muted',
  failed: 'error',
  superseded: 'muted',
} as const;

const STATUS__LABELS = {
  live: 'Live',
  building: 'Building',
  queued: 'Queued',
  failed: 'Failed',
  superseded: 'Superseded',
} as const;

// The picture of the product is the product: the console's own table, not a drawing of it
const LandingHero = () => (
  <Container ctnSize="lg" spcType="pv" spcScale="section" spcSize="xs">
    <Stack layGapSize="xl">
      <Stack layGapSize="base" layAlign="flex-start">
        <Heading hAs="h1" txtSize="display-base" txtWrap="balance">
          Push a branch. It’s live before you’ve switched tabs.
        </Heading>
        <TextSection
          txtAs="p"
          txtVariant="lead"
          txtColor="muted"
          txtIsReadableWidth
          txtWrap="pretty"
        >
          Kontora builds, ships and watches your services in Frankfurt and
          Warsaw. When a release goes wrong, the last good one is a click away.
        </TextSection>
        <Cluster layGapSize="sm">
          <Button srfVariant="solid" btnSize="lg">
            Start free
          </Button>
          <HStack layGapSize="xs">
            <Code>{COMMAND}</Code>
            <CopyButton
              cpyText={COMMAND}
              cpyLabel="Copy the command"
              btnIsIcon
              btnSize="sm"
            />
          </HStack>
        </Cluster>
      </Stack>
      <Table
        tblIsFramed
        tblStackedBelow="md"
        aria-label="Deploys in the console"
      >
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Release</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
            <Table.HeaderCell>Branch</Table.HeaderCell>
            <Table.HeaderCell tblAlign="end">Duration</Table.HeaderCell>
            <Table.HeaderCell tblAlign="end">Started</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {DEPLOYS.slice(0, 5).map((deploy) => (
            <Table.Row key={deploy.id}>
              <Table.HeaderCell scope="row">
                <TextSection txtSize="sm" txtWeight="medium">
                  {deploy.message}
                </TextSection>
              </Table.HeaderCell>
              <Table.Cell tblLabel="Status">
                <Badge
                  bdgSize="sm"
                  srfVariant="soft"
                  srfTheme={STATUS__TONES[deploy.status]}
                >
                  {STATUS__LABELS[deploy.status]}
                </Badge>
              </Table.Cell>
              <Table.Cell tblLabel="Branch">
                <TextSection txtWrap="nowrap">
                  <Code>{deploy.branch}</Code>
                </TextSection>
              </Table.Cell>
              <Table.Cell tblAlign="end" tblLabel="Duration">
                {deploy.duration}
              </Table.Cell>
              <Table.Cell tblAlign="end" tblLabel="Started">
                {deploy.createdAt}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Stack>
  </Container>
);

export { LandingHero };
