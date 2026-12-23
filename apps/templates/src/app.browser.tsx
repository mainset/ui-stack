import { MainSetProvider } from '@mainset/react/containers';
import React from 'react';
import { RouterProvider, createHashRouter } from 'react-router';

import { routes } from './routes';

// The routes live in the URL's hash, so the build is plain files: no server rewrites
const router = createHashRouter(routes);

const BrowserReactApp = (
  <MainSetProvider>
    <RouterProvider router={router} />
  </MainSetProvider>
);

export default BrowserReactApp;
