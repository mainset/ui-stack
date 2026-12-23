import { Layout } from '@mainset/react/blocks';
import { Avatar, Button, Menu, NavList } from '@mainset/react/components';
import { HStack, Stack, TextSection } from '@mainset/react/elements';
import { ChevronsUpDown } from 'lucide-react';
import React from 'react';
import { NavLink, Outlet } from 'react-router';

import { ConsoleSearch } from './ConsoleSearch';
import { NAV__GROUPS } from './console.navigation';

const ConsoleLayout = () => (
  <Layout>
    <Layout.Header>
      <Layout.Toggle />
      <Menu mnuAlign="start">
        <Menu.Trigger>
          <Button
            srfVariant="ghost"
            srfTheme="base"
            btnSize="sm"
            btnIconEnd={<ChevronsUpDown aria-hidden />}
          >
            Kontora
          </Button>
        </Menu.Trigger>
        <Menu.List>
          <Menu.Item>Kontora</Menu.Item>
          <Menu.Item>Personal</Menu.Item>
          <Menu.Separator />
          <Menu.Item>Create a workspace</Menu.Item>
        </Menu.List>
      </Menu>
      <HStack layGapSize="sm" style={{ marginInlineStart: 'auto' }}>
        <ConsoleSearch />
        <Avatar avtName="Olena Marchuk" avtSize="sm" />
      </HStack>
    </Layout.Header>
    <Layout.NavBar aria-label="Main">
      <Stack layGapSize="base">
        {NAV__GROUPS.map((group) => (
          <Stack key={group.label} layGapSize="xs">
            <TextSection
              txtSize="xs"
              txtColor="subtle"
              spcType="ph"
              spcScale="element"
              spcSize="lg"
            >
              {group.label}
            </TextSection>
            <NavList>
              {group.links.map(({ to, label, Icon }) => (
                <NavList.Item key={to}>
                  <NavList.Link navAs={NavLink} to={to} navIconStart={<Icon />}>
                    {label}
                  </NavList.Link>
                </NavList.Item>
              ))}
            </NavList>
          </Stack>
        ))}
      </Stack>
    </Layout.NavBar>
    <Layout.Content>
      <Outlet />
    </Layout.Content>
  </Layout>
);

export { ConsoleLayout };
