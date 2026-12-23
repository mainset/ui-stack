import { Container, Heading, Hr, Stack } from '@mainset/react/elements';
import React from 'react';
import { useParams } from 'react-router';

import { ActionsSection } from './sections/ActionsSection';
import { DataSection } from './sections/DataSection';
import { FeedbackSection } from './sections/FeedbackSection';
import { FormsSection } from './sections/FormsSection';
import { NavigationSection } from './sections/NavigationSection';
import { OverlaysSection } from './sections/OverlaysSection';
import { PickersSection } from './sections/PickersSection';
import { TextSectionGallery } from './sections/TextSectionGallery';

const SECTIONS: Record<string, { title: string; Section: React.FC }> = {
  text: { title: 'Text', Section: TextSectionGallery },
  actions: { title: 'Actions', Section: ActionsSection },
  forms: { title: 'Forms', Section: FormsSection },
  pickers: { title: 'Pickers', Section: PickersSection },
  feedback: { title: 'Feedback', Section: FeedbackSection },
  data: { title: 'Data', Section: DataSection },
  navigation: { title: 'Navigation', Section: NavigationSection },
  overlays: { title: 'Overlays', Section: OverlaysSection },
};

// Every part of the library with its states, by section: `#/gallery`, or one of them at
// `#/gallery/forms`. The screenshots are taken here (scripts/screenshots.mjs).
const GalleryPage = () => {
  const { section } = useParams();
  const shown = Object.entries(SECTIONS).filter(
    ([key]) => !section || key === section,
  );

  return (
    <Container ctnSize="lg" spcType="pv" spcScale="block" spcSize="xs">
      <Stack layGapSize="xl">
        {shown.map(([key, { title, Section }]) => (
          <Stack key={key} stkAs="section" layGapSize="base">
            <Heading hAs="h1">{title}</Heading>
            <Hr hrColor="subtle" />
            <Section />
          </Stack>
        ))}
      </Stack>
    </Container>
  );
};

export { GalleryPage };
