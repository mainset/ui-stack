import { Layout } from '@mainset/react/blocks';
import { Button } from '@mainset/react/components';
import {
  Container,
  Grid,
  HStack,
  Heading,
  Hr,
  Link,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import React from 'react';
import { Link as RouterLink } from 'react-router';

import { LandingFeatures } from './LandingFeatures';
import { LandingHero } from './LandingHero';
import { LandingPlans } from './LandingPlans';
import { LandingQuestions } from './LandingQuestions';
import { Logo } from './Logo';

const NAV__LINKS = ['Product', 'Docs', 'Pricing', 'Status'];

const FOOTER__GROUPS = [
  { title: 'Product', links: ['Deploys', 'Databases', 'Domains', 'Pricing'] },
  { title: 'Developers', links: ['Docs', 'API', 'Command line', 'Status'] },
  { title: 'Company', links: ['About', 'Work with us', 'Press'] },
  { title: 'Legal', links: ['Terms', 'Privacy', 'Processors'] },
];

const LandingPage = () => (
  <Layout>
    <Layout.Header blLayScrolledVariant="frosted" blLayVariant="transparent">
      <Container ctnSize="lg">
        <HStack layJustify="space-between">
          <HStack layGapSize="lg">
            <Logo />
            <HStack
              stkAs="nav"
              aria-label="Main"
              layGapSize="base"
              flxDisplay={{ base: 'none', md: 'flex' }}
            >
              {NAV__LINKS.map((label) => (
                <Link
                  key={label}
                  href="#/landing"
                  txtSize="sm"
                  txtColor="muted"
                  lnkUnderline="none"
                >
                  {label}
                </Link>
              ))}
            </HStack>
          </HStack>
          <HStack layGapSize="xs">
            <Button
              btnAs={RouterLink}
              to="/sign-in"
              btnSize="sm"
              srfVariant="ghost"
              srfTheme="base"
            >
              Sign in
            </Button>
            <Button btnSize="sm" srfVariant="solid">
              Start free
            </Button>
          </HStack>
        </HStack>
      </Container>
    </Layout.Header>

    <Layout.Content>
      <LandingHero />
      <LandingFeatures />
      <LandingPlans />
      <LandingQuestions />

      <Container ctnSize="lg">
        <Hr hrColor="subtle" />
        <Stack
          layGapSize="base"
          spcType="pv"
          spcScale="section"
          spcSize="base"
          layAlign="flex-start"
        >
          <Heading hAs="h2" txtSize="display-sm" txtWrap="balance">
            Your next push can be live in a minute
          </Heading>
          <TextSection txtAs="p" txtColor="muted">
            No card needed. The first project is free for as long as you keep
            it.
          </TextSection>
          <Button srfVariant="solid" btnSize="lg">
            Deploy a repository
          </Button>
        </Stack>
      </Container>

      <Layout.Footer>
        <Container ctnSize="lg" spcType="pv" spcScale="block" spcSize="xs">
          <Stack layGapSize="xl">
            <Grid grdColumns={{ base: 2, md: 4 }} layGapSize="lg">
              {FOOTER__GROUPS.map((group) => (
                <Stack key={group.title} layGapSize="xs" layAlign="flex-start">
                  <TextSection txtSize="sm" txtWeight="medium">
                    {group.title}
                  </TextSection>
                  {group.links.map((label) => (
                    <Link
                      key={label}
                      href="#/landing"
                      txtSize="sm"
                      txtColor="muted"
                      lnkUnderline="none"
                    >
                      {label}
                    </Link>
                  ))}
                </Stack>
              ))}
            </Grid>
            <TextSection txtAs="p" txtSize="xs" txtColor="subtle">
              © 2026 Kolvane sp. z o.o., Warsaw
            </TextSection>
          </Stack>
        </Container>
      </Layout.Footer>
    </Layout.Content>
  </Layout>
);

export { LandingPage };
