import { Alert, Button, EmptyState } from '@mainset/react/components';
import {
  CardBasic,
  Cluster,
  Code,
  Grid,
  Progress,
  Skeleton,
  Spinner,
  Stack,
  Table,
} from '@mainset/react/elements';
import {
  CircleAlert,
  CircleCheck,
  Globe,
  Info,
  TriangleAlert,
} from 'lucide-react';
import React from 'react';

import { Example } from '../Example';

const FeedbackSection = () => (
  <Stack layGapSize="lg">
    <Example title="Alerts">
      <Alert srfTheme="info" alrtIcon={<Info aria-hidden />}>
        Maintenance on Sunday from 02:00 to 03:00. Deploys will wait.
      </Alert>
      <Alert
        srfTheme="success"
        alrtIcon={<CircleCheck aria-hidden />}
        alrtTitle="Domain verified"
      >
        Mail from kolvane.example can go out now.
      </Alert>
      <Alert
        srfTheme="warning"
        alrtIcon={<TriangleAlert aria-hidden />}
        alrtTitle="Card expires soon"
        alrtActions={<Button btnSize="sm">Update card</Button>}
      >
        The card ending in 4417 expires on 31 December.
      </Alert>
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <Alert
          srfTheme="info"
          alrtTitle="Narrow, on any screen"
          alrtActions={
            <>
              <Button btnSize="sm">Check again</Button>
              <Button btnSize="sm">Send the link again</Button>
            </>
          }
          alrtOnDismiss={() => undefined}
        >
          The actions go under the text where there is no room beside it.
        </Alert>
        <Alert srfTheme="error" alrtTitle="A long name breaks">
          <Code>
            KOLVANE_STOREFRONT_PRODUCTION_EUROPE_FRANKFURT_DATABASE_URL
          </Code>{' '}
          is set twice: in the environment and in
          kolvane_storefront_production_europe_frankfurt_shared.
        </Alert>
      </Grid>
      <Alert
        srfTheme="error"
        alrtIcon={<CircleAlert aria-hidden />}
        alrtTitle="Build failed"
        alrtOnDismiss={() => undefined}
      >
        Step 4 of 6 stopped with exit code 1.
      </Alert>
    </Example>
    <Example title="Empty: the first one, nothing found, failed to load">
      <CardBasic crdIsFlush>
        <EmptyState
          empIcon={<Globe />}
          empTitle="No domains yet"
          empActions={
            <>
              <Button>Read the guide</Button>
              <Button srfVariant="solid">Add a domain</Button>
            </>
          }
        >
          Add the address your customers will type. We set up its certificate.
        </EmptyState>
      </CardBasic>
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="base">
        <Table tblIsFramed aria-label="Invoices">
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell>Invoice</Table.HeaderCell>
              <Table.HeaderCell>Client</Table.HeaderCell>
              <Table.HeaderCell tblAlign="end">Amount</Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            <Table.Row>
              <Table.Cell colSpan={3}>
                <EmptyState
                  empSize="sm"
                  empTitle="No invoices match “Vlna 2027”"
                  empActions={<Button btnSize="sm">Clear the filters</Button>}
                />
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
        <CardBasic crdIsFlush>
          <EmptyState
            empSize="sm"
            srfTheme="error"
            empIcon={<CircleAlert />}
            empTitle="Couldn’t load the activity"
            empActions={<Button btnSize="sm">Try again</Button>}
          >
            The server took too long to answer.
          </EmptyState>
        </CardBasic>
      </Grid>
    </Example>
    <Example title="Progress and loading">
      <Progress aria-label="Upload" prgValue={64} />
      <Cluster>
        <Spinner spnSize="sm" />
        <Spinner />
        <Spinner spnSize="lg" />
      </Cluster>
      <Skeleton sklVariant="text" sklLines={3} />
    </Example>
  </Stack>
);

export { FeedbackSection };
