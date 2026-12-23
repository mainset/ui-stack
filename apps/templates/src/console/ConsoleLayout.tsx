import { Layout } from '@mainset/react/blocks';
import { Avatar, Button, Menu, NavList } from '@mainset/react/components';
import {
  HStack,
  KeyboardKey,
  Stack,
  TextSection,
} from '@mainset/react/elements';
import {
  Activity,
  Boxes,
  ChevronsUpDown,
  Database,
  Globe,
  KeyRound,
  Rocket,
  Search,
  Settings,
} from 'lucide-react';
import React from 'react';
import { NavLink, Outlet } from 'react-router';

const NAV__GROUPS = [
  {
    label: 'Project',
    links: [
      { to: '/console/deploys', label: 'Deploys', Icon: Rocket },
      { to: '/console/services', label: 'Services', Icon: Boxes },
      { to: '/console/databases', label: 'Databases', Icon: Database },
      { to: '/console/domains', label: 'Domains', Icon: Globe },
    ],
  },
  {
    label: 'Manage',
    links: [
      { to: '/console/variables', label: 'Variables', Icon: KeyRound },
      { to: '/console/activity', label: 'Activity', Icon: Activity },
      { to: '/console/settings', label: 'Settings', Icon: Settings },
    ],
  },
];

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
        <Button
          srfVariant="outlined"
          srfTheme="base"
          srfHover="border"
          btnSize="sm"
          btnIconStart={<Search aria-hidden />}
          btnIconEnd={<KeyboardKey>⌘K</KeyboardKey>}
        >
          Search
        </Button>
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
              spcSize="sm"
            >
              {group.label}
            </TextSection>
            <NavList>
              {group.links.map(({ to, label, Icon }) => (
                <NavList.Item key={to}>
                  <NavList.Link navAs={NavLink} to={to}>
                    <Icon aria-hidden size={16} />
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
