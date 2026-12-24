import {
  Activity,
  Boxes,
  Database,
  Globe,
  KeyRound,
  Rocket,
  Settings,
} from 'lucide-react';

// The console's pages, for the sidebar and the search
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

export { NAV__GROUPS };
