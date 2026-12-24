import { Button, CodeBlock, Meter, Timeline } from '@mainset/react/components';
import {
  CardBasic,
  Container,
  Grid,
  HStack,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

const BUILD__LOG = `$ pnpm run build
✓ 214 modules transformed
✗ src/basket/total.ts:41
  Property 'discount' is missing in type 'Line'`;

const RollbackCard = () => (
  <CardBasic>
    <Stack layGapSize="base">
      <Timeline>
        <Timeline.Item
          tmlTitle="Rolled back to v2.18.3"
          tmlTime="14:07"
          tmlTone="success"
        >
          By Olena Marchuk, in 4 seconds
        </Timeline.Item>
        <Timeline.Item
          tmlTitle="Errors at checkout"
          tmlTime="14:06"
          tmlTone="error"
        >
          3.1% of requests, up from 0.02%
        </Timeline.Item>
        <Timeline.Item tmlTitle="Released v2.19.0" tmlTime="14:02" />
      </Timeline>
      <HStack>
        <Button btnSize="sm">Roll back</Button>
      </HStack>
    </Stack>
  </CardBasic>
);

const UsageCard = () => (
  <CardBasic>
    <Stack layGapSize="base">
      <Meter mtrLabel="Compute" mtrValue={312} mtrLimit={500} mtrUnit="hours" />
      <Meter mtrLabel="Traffic" mtrValue={41} mtrLimit={100} mtrUnit="GB" />
      <TextSection txtAs="p" txtSize="sm" txtColor="muted">
        At this pace the month ends at €24, as planned.
      </TextSection>
    </Stack>
  </CardBasic>
);

const FEATURES = [
  {
    title: 'Go back as easily as you went forward',
    text: 'Every release keeps its image and its variables, so a rollback is a switch, not a rebuild. It takes seconds, and anyone on the team can do it.',
    Picture: RollbackCard,
  },
  {
    title: 'The line that broke the build, first',
    text: 'Logs open at the first error, with the file and the line. No scrolling through ten thousand lines of a package manager talking to itself.',
    Picture: () => (
      <CodeBlock
        cdbTitle="Build 1482, step 3"
        cdbCode={BUILD__LOG}
        cdbHasCopyButton={false}
      />
    ),
  },
  {
    title: 'A bill you could have guessed',
    text: 'You see where the month will end while it’s still running. Set a limit, and we ask before going over it.',
    Picture: UsageCard,
  },
];

// A sentence or two beside the part of the product it is about
const LandingFeatures = () => (
  <Container ctnSize="lg" spcType="pv" spcScale="section" spcSize="xs">
    <Stack layGapSize="xl" style={{ rowGap: 'var(--ms-space-20)' }}>
      {FEATURES.map(({ title, text, Picture }) => (
        <Grid
          key={title}
          grdColumns={{ base: 1, md: 2 }}
          layGapSize="xl"
          layAlign="center"
        >
          <Stack layGapSize="sm">
            <Heading hAs="h2" txtSize="xl" txtWrap="balance">
              {title}
            </Heading>
            <TextSection txtAs="p" txtColor="muted" txtWrap="pretty">
              {text}
            </TextSection>
          </Stack>
          <Picture />
        </Grid>
      ))}
    </Stack>
  </Container>
);

export { LandingFeatures };
