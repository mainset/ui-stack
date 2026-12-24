import { Accordion } from '@mainset/react/components';
import { Container, Grid, Heading, TextSection } from '@mainset/react/elements';
import React from 'react';

const QUESTIONS = [
  {
    id: 'where',
    question: 'Where does my code run?',
    answer:
      'In Frankfurt or Warsaw, whichever you pick per project. Backups stay in the same country.',
  },
  {
    id: 'move',
    question: 'Can I move an app that already runs somewhere?',
    answer:
      'If it has a Dockerfile, or builds with one command, yes. Databases move with a dump, and we can do it with you on a call.',
  },
  {
    id: 'limit',
    question: 'What happens when I reach a limit?',
    answer:
      'Nothing stops. We write to you at 80%, and ask before anything costs more than your plan.',
  },
];

const LandingQuestions = () => (
  <Container ctnSize="lg" spcType="pv" spcScale="section" spcSize="xs">
    <Grid grdColumns={{ base: 1, md: 2 }} layGapSize="xl">
      <Heading hAs="h2" txtSize="xl">
        Questions people ask first
      </Heading>
      <Accordion>
        {QUESTIONS.map(({ id, question, answer }) => (
          <Accordion.Item key={id} accId={id}>
            <Accordion.Trigger>{question}</Accordion.Trigger>
            <Accordion.Panel>
              <TextSection txtColor="muted">{answer}</TextSection>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </Grid>
  </Container>
);

export { LandingQuestions };
