import {
  Code,
  Heading,
  KeyboardKey,
  Link,
  ListBasic,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const TextSectionGallery = () => (
  <Stack layGapSize="lg">
    <Example title="Headings at their own sizes">
      <Heading hAs="h1">Invoices are due in fourteen days</Heading>
      <Heading hAs="h2">Invoices are due in fourteen days</Heading>
      <Heading hAs="h3">Invoices are due in fourteen days</Heading>
      <Heading hAs="h4">Invoices are due in fourteen days</Heading>
      <Heading hAs="h5">Invoices are due in fourteen days</Heading>
    </Example>
    <Example title="Display sizes">
      <Heading hAs="h2" txtSize="display-base">
        Ship on Friday, sleep on Saturday
      </Heading>
      <Heading hAs="h2" txtSize="display-sm" txtColor="primary">
        Ship on Friday, sleep on Saturday
      </Heading>
    </Example>
    <Example title="Text">
      <TextSection
        txtAs="p"
        txtVariant="lead"
        txtColor="muted"
        txtIsReadableWidth
      >
        Releases go out from your own pipeline, and roll back in one step when
        something looks wrong.
      </TextSection>
      <TextSection txtAs="p" txtIsReadableWidth>
        Every release keeps its image, its variables and its logs. Run{' '}
        <Code>pnpm deploy</Code> or press <KeyboardKey>D</KeyboardKey>, and read{' '}
        <Link href="#/gallery/text">how rollbacks work</Link> before the first
        one.
      </TextSection>
      <TextSection txtAs="p" txtSize="sm" txtColor="muted">
        Small and muted: hints, table details, captions.
      </TextSection>
      <TextSection txtAs="p" txtSize="xs" txtColor="subtle">
        Extra small and subtle: timestamps, group labels.
      </TextSection>
    </Example>
    <Example title="List">
      <ListBasic lstStyle="unordered">
        <ListBasic.Item>
          Images are kept for the last ten releases
        </ListBasic.Item>
        <ListBasic.Item>Logs are kept for thirty days</ListBasic.Item>
      </ListBasic>
    </Example>
  </Stack>
);

export { TextSectionGallery };
