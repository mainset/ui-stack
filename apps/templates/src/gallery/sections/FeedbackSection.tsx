import { Alert, Button } from '@mainset/react/components';
import {
  Cluster,
  Progress,
  Skeleton,
  Spinner,
  Stack,
} from '@mainset/react/elements';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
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
        Mail from kontora.eu can go out now.
      </Alert>
      <Alert
        srfTheme="warning"
        alrtIcon={<TriangleAlert aria-hidden />}
        alrtTitle="Card expires soon"
        alrtActions={<Button btnSize="sm">Update card</Button>}
      >
        The card ending in 4417 expires on 31 December.
      </Alert>
      <Alert
        srfTheme="error"
        alrtIcon={<CircleAlert aria-hidden />}
        alrtTitle="Build failed"
        alrtOnDismiss={() => undefined}
      >
        Step 4 of 6 stopped with exit code 1.
      </Alert>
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
