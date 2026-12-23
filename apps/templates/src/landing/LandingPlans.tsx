import { PageHeader, Pricing } from '@mainset/react/blocks';
import { Button, SegmentedControl } from '@mainset/react/components';
import { Badge, Container, Stack } from '@mainset/react/elements';
import React from 'react';

const PERIOD__OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

const LandingPlans = () => {
  const [period, setPeriod] = React.useState('monthly');
  const isYearly = period === 'yearly';

  return (
    <Container ctnSize="lg" spcType="pv" spcScale="section" spcSize="xs">
      <Stack layGapSize="lg">
        <PageHeader
          blPghTitle="Pricing"
          blPghTitleAs="h2"
          blPghActions={
            <SegmentedControl
              aria-label="Billing"
              sgcName="billing"
              sgcOptions={PERIOD__OPTIONS}
              sgcValue={period}
              sgcOnChange={setPeriod}
            />
          }
        >
          Change or leave at any time. Yearly plans have two months free.
        </PageHeader>
        <Pricing>
          <Pricing.Plan
            blPrcTitle="Hobby"
            blPrcPrice="€0"
            blPrcPeriod="for as long as you like"
            blPrcAction={<Button btnIsFullWidth>Start free</Button>}
            blPrcFeatures={[
              'One project',
              '100 hours of compute',
              'Logs for a day',
            ]}
          >
            For the thing you’ve been meaning to put online.
          </Pricing.Plan>
          <Pricing.Plan
            blPrcTitle="Team"
            blPrcBadge={
              <Badge bdgSize="sm" srfVariant="soft" srfTheme="primary">
                Most teams
              </Badge>
            }
            blPrcPrice={isYearly ? '€20' : '€24'}
            blPrcPeriod={isYearly ? 'a month, billed yearly' : 'a month'}
            blPrcIsHighlighted
            blPrcAction={
              <Button srfVariant="solid" btnIsFullWidth>
                Try it for 14 days
              </Button>
            }
            blPrcFeatures={[
              'Ten projects, five people',
              '500 hours of compute, then €0.04 an hour',
              'Logs for 30 days',
              'A preview for every pull request',
            ]}
          >
            For a product that people rely on.
          </Pricing.Plan>
          <Pricing.Plan
            blPrcTitle="Company"
            blPrcPrice="Let’s talk"
            blPrcAction={<Button btnIsFullWidth>Write to sales</Button>}
            blPrcFeatures={[
              'As many projects and people as you need',
              'Single sign-on and an audit log',
              'An answer within an hour, day and night',
            ]}
          >
            For several teams, a security review and an invoice.
          </Pricing.Plan>
        </Pricing>
      </Stack>
    </Container>
  );
};

export { LandingPlans };
