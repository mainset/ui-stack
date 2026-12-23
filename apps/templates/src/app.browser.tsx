import { MainSetProvider } from '@mainset/react/containers';
import { THEME__STORAGE_KEY } from '@mainset/ui-core/theme';
import React from 'react';
import { RouterProvider, createHashRouter } from 'react-router';

import { routes } from './routes';

// The routes live in the URL's hash, so the build is plain files: no server rewrites
const router = createHashRouter(routes);

const BrowserReactApp = (
  // The theme picked in Settings → Appearance stays, on every page and visit
  <MainSetProvider themeStorageKey={THEME__STORAGE_KEY}>
    <RouterProvider router={router} />
  </MainSetProvider>
);

export default BrowserReactApp;
