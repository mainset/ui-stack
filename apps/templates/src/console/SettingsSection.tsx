import {
  CardBasic,
  Heading,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';

const SettingsSection = ({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children: React.ReactNode;
}) => (
  <CardBasic srfAs="section">
    <Stack layGapSize="base">
      <Stack layGapSize="xs">
        <Heading hAs="h2" txtSize="base">
          {title}
        </Heading>
        <TextSection txtAs="p" txtSize="sm" txtColor="muted">
          {lead}
        </TextSection>
      </Stack>
      {children}
    </Stack>
  </CardBasic>
);

export { SettingsSection };
