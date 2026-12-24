import React from 'react';
import type { RouteObject } from 'react-router';
import { Navigate } from 'react-router';

import { ConsoleLayout } from './console/ConsoleLayout';
import { DeploysPage } from './console/DeploysPage';
import { SettingsPage } from './console/SettingsPage';
import { GalleryPage } from './gallery/GalleryPage';
import { LandingPage } from './landing/LandingPage';
import { SignInPage } from './sign-in/SignInPage';

const routes: RouteObject[] = [
  { index: true, element: <Navigate to="/console/deploys" replace /> },
  {
    path: 'console',
    element: <ConsoleLayout />,
    children: [
      { path: 'deploys', element: <DeploysPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  { path: 'landing', element: <LandingPage /> },
  { path: 'sign-in', element: <SignInPage /> },
  { path: 'gallery', element: <GalleryPage /> },
  { path: 'gallery/:section', element: <GalleryPage /> },
];

export { routes };
