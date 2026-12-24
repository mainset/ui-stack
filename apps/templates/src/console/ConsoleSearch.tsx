import type { CommandPaletteItem } from '@mainset/react/components';
import { Button, CommandPalette } from '@mainset/react/components';
import { useOverlay, useToast } from '@mainset/react/containers';
import { KeyboardKey } from '@mainset/react/elements';
import { useHotkey } from '@mainset/react/hooks';
import {
  Boxes,
  GitCommitHorizontal,
  RotateCcw,
  Search,
  Undo2,
  UserPlus,
} from 'lucide-react';
import React from 'react';
import { Link } from 'react-router';

import { DEPLOYS, SERVICES } from './console.data';
import { NAV__GROUPS } from './console.navigation';

const SEARCH__PALETTE_ID = 'console-search';
const SEARCH__KEYS = /mac|iphone|ipad/i.test(navigator.platform)
  ? '⌘K'
  : 'Ctrl K';

// Other words a page is looked for by
const PAGE__KEYWORDS: Record<string, string[]> = {
  Deploys: ['releases', 'builds'],
  Domains: ['dns', 'certificates', 'tls'],
  Variables: ['environment', 'secrets', 'env'],
  Activity: ['audit log', 'history'],
  Settings: ['members', 'billing', 'plan'],
};

const PAGES: CommandPaletteItem[] = NAV__GROUPS.flatMap(({ links }) =>
  links.map(({ to, label, Icon }) => ({
    id: to,
    label,
    group: 'Go to',
    icon: <Icon />,
    keywords: PAGE__KEYWORDS[label],
    href: to,
  })),
);

const RESOURCES: CommandPaletteItem[] = [
  ...SERVICES.map((service) => ({
    id: `service-${service}`,
    label: service,
    group: 'Services',
    icon: <Boxes />,
    href: '/console/deploys',
  })),
  ...DEPLOYS.map(({ id, message, service, branch, commit }) => ({
    id,
    label: message,
    description: `${service} · ${branch} · ${commit}`,
    group: 'Deploys',
    icon: <GitCommitHorizontal />,
    keywords: [id, service, branch, commit],
    href: '/console/deploys',
  })),
];

/** The router's link, by the `href` of an item */
const PaletteLink = ({ href, ...props }: React.ComponentProps<'a'>) => (
  <Link to={href ?? '/'} {...props} />
);

const ConsoleSearch = () => {
  const palette = useOverlay(SEARCH__PALETTE_ID);
  const { toast } = useToast();

  const redeploy = React.useCallback(
    () => toast({ tstTitle: 'Deploying storefront from main' }),
    [toast],
  );
  useHotkey('mod+k', palette.toggle);
  useHotkey('d', redeploy);

  const items = React.useMemo<CommandPaletteItem[]>(
    () => [
      ...PAGES,
      {
        id: 'redeploy',
        label: 'Redeploy storefront',
        group: 'Actions',
        icon: <RotateCcw />,
        keywords: ['restart', 'rebuild'],
        shortcut: ['D'],
        onSelect: redeploy,
      },
      {
        id: 'roll-back',
        label: 'Roll back storefront',
        description: 'To b07d2e1, live 38 minutes ago',
        group: 'Actions',
        icon: <Undo2 />,
        keywords: ['revert', 'undo'],
        onSelect: () =>
          toast({ tstTitle: 'Rolling back storefront to b07d2e1' }),
      },
      {
        id: 'invite',
        label: 'Invite a person',
        group: 'Actions',
        icon: <UserPlus />,
        keywords: ['member', 'team', 'add'],
        href: '/console/settings',
      },
      ...RESOURCES,
    ],
    [redeploy, toast],
  );

  return (
    <>
      <Button
        btnSize="sm"
        btnIconStart={<Search aria-hidden />}
        onClick={palette.open}
      >
        Search
        <KeyboardKey>{SEARCH__KEYS}</KeyboardKey>
      </Button>
      <CommandPalette
        cmdId={SEARCH__PALETTE_ID}
        cmdItems={items}
        cmdLinkAs={PaletteLink}
        cmdPlaceholder="Find a page, service or deploy…"
        cmdLabel="Search the console"
      />
    </>
  );
};

export { ConsoleSearch };
