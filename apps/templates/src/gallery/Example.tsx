import { Stack, TextSection } from '@mainset/react/elements';
import React from 'react';

/** A labelled group of examples */
const Example = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <Stack layGapSize="sm">
    <TextSection txtSize="xs" txtColor="subtle">
      {title}
    </TextSection>
    {children}
  </Stack>
);

export { Example };
