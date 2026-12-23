import { HStack, TextSection } from '@mainset/react/elements';
import React from 'react';

const Logo = () => (
  <HStack stkAs="span" layGapSize="xs">
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path
        d="M3 2h4v6.2L13.2 2H18l-7.1 7.2L18 18h-4.9L7 10.9V18H3z"
        fill="currentColor"
      />
    </svg>
    <TextSection txtWeight="semibold">Kolvane</TextSection>
  </HStack>
);

export { Logo };
