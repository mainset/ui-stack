// Sample data of the console template: a hosting product's releases

type DeployStatus = 'live' | 'building' | 'queued' | 'failed' | 'superseded';

interface Deploy {
  id: string;
  service: string;
  message: string;
  branch: string;
  commit: string;
  environment: 'Production' | 'Preview';
  status: DeployStatus;
  duration: string;
  author: string;
  createdAt: string;
}

const DEPLOYS: Deploy[] = [
  {
    id: 'dpl_8Qv2',
    service: 'storefront',
    message: 'Keep the basket when a session expires',
    branch: 'main',
    commit: '4f1c9ae',
    environment: 'Production',
    status: 'building',
    duration: '0m 48s',
    author: 'Olena Marchuk',
    createdAt: '2 min ago',
  },
  {
    id: 'dpl_7Lx9',
    service: 'storefront',
    message: 'Show delivery dates in the visitor’s time zone',
    branch: 'main',
    commit: 'b07d2e1',
    environment: 'Production',
    status: 'live',
    duration: '2m 14s',
    author: 'Tomasz Wrona',
    createdAt: '38 min ago',
  },
  {
    id: 'dpl_7Kp1',
    service: 'billing-api',
    message: 'Retry failed card payments after 24 hours',
    branch: 'feat/payment-retry',
    commit: '91be7c4',
    environment: 'Preview',
    status: 'failed',
    duration: '1m 02s',
    author: 'Priya Raman',
    createdAt: '1 hour ago',
  },
  {
    id: 'dpl_7Jd4',
    service: 'billing-api',
    message: 'Round tax per line, not per invoice',
    branch: 'main',
    commit: 'e5a3f08',
    environment: 'Production',
    status: 'live',
    duration: '1m 37s',
    author: 'Priya Raman',
    createdAt: '3 hours ago',
  },
  {
    id: 'dpl_7Hb6',
    service: 'warehouse-sync',
    message: 'Import stock levels in batches of 500',
    branch: 'main',
    commit: '2cd881b',
    environment: 'Production',
    status: 'live',
    duration: '0m 56s',
    author: 'Jonas Lindqvist',
    createdAt: 'Yesterday, 17:20',
  },
  {
    id: 'dpl_7Gm3',
    service: 'storefront',
    message: 'Larger tap targets in the size picker',
    branch: 'fix/size-picker',
    commit: 'a94c6d2',
    environment: 'Preview',
    status: 'queued',
    duration: '—',
    author: 'Olena Marchuk',
    createdAt: 'Yesterday, 15:04',
  },
  {
    id: 'dpl_7Fa8',
    service: 'storefront',
    message: 'Compress product photos on upload',
    branch: 'main',
    commit: '6e07b5f',
    environment: 'Production',
    status: 'superseded',
    duration: '2m 31s',
    author: 'Tomasz Wrona',
    createdAt: '21 Dec, 11:46',
  },
];

const SERVICES = ['storefront', 'billing-api', 'warehouse-sync'];

export { DEPLOYS, SERVICES };
export type { Deploy, DeployStatus };
