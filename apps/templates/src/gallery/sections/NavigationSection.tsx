import {
  Breadcrumb,
  NavList,
  Pagination,
  Steps,
  Tabs,
} from '@mainset/react/components';
import { Grid, Stack } from '@mainset/react/elements';
import React from 'react';

import { Example } from '../Example';

const NavigationSection = () => (
  <Stack layGapSize="lg">
    <Example title="Breadcrumb">
      <Breadcrumb>
        <Breadcrumb.Item href="#/gallery/navigation">Clients</Breadcrumb.Item>
        <Breadcrumb.Item href="#/gallery/navigation">
          Studio Vlna
        </Breadcrumb.Item>
        <Breadcrumb.Item brcIsCurrent>INV-0412</Breadcrumb.Item>
      </Breadcrumb>
    </Example>
    <Example title="Tabs">
      <Tabs tbsDefaultId="unpaid">
        <Tabs.List aria-label="Invoices">
          <Tabs.Trigger tbsId="unpaid">Unpaid</Tabs.Trigger>
          <Tabs.Trigger tbsId="paid">Paid</Tabs.Trigger>
          <Tabs.Trigger tbsId="drafts">Drafts</Tabs.Trigger>
          <Tabs.Trigger tbsId="archive" disabled>
            Archive
          </Tabs.Trigger>
        </Tabs.List>
      </Tabs>
    </Example>
    <Example title="Pagination">
      <Pagination
        pgnPage={4}
        pgnPageCount={12}
        pgnOnPageChange={() => undefined}
      />
    </Example>
    <Example title="Steps">
      <Steps stpCurrent={2} aria-label="Setup">
        <Steps.Item>Your company</Steps.Item>
        <Steps.Item>Bank account</Steps.Item>
        <Steps.Item>First invoice</Steps.Item>
      </Steps>
    </Example>
    <Example title="Navigation lists">
      <Grid grdColumns={{ base: 1, sm: 2 }} layGapSize="xl">
        {(['soft', 'line'] as const).map((variant) => (
          <NavList key={variant} navVariant={variant}>
            <NavList.Item>
              <NavList.Link href="#/gallery/navigation" aria-current="page">
                Invoices
              </NavList.Link>
            </NavList.Item>
            <NavList.Item>
              <NavList.Link href="#/gallery/navigation">Clients</NavList.Link>
            </NavList.Item>
            <NavList.Item>
              <NavList.Link href="#/gallery/navigation">Reports</NavList.Link>
            </NavList.Item>
          </NavList>
        ))}
      </Grid>
    </Example>
  </Stack>
);

export { NavigationSection };
