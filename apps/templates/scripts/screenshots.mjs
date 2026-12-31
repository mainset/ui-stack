// Screenshots of the templates and the gallery, for looking at a change before it ships:
//   pnpm run build && pnpm run screenshots -- --out <folder> [--only gallery-forms,console]
// Every shot in light and dark, on a desktop and a phone. Uses the Chrome installed on the
// machine (playwright-core downloads no browser).
import { createReadStream, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';

const { values: options } = parseArgs({
  args: process.argv.slice(2).filter((argument) => argument !== '--'),
  options: {
    out: { type: 'string', default: 'screenshots' },
    only: { type: 'string', default: '' },
    schemes: { type: 'string', default: 'light,dark' },
    sizes: { type: 'string', default: 'desktop,phone' },
  },
});

const VIEWPORTS = {
  desktop: { width: 1280, height: 800 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 390, height: 844 },
};

const openWith = (name) => async (page) => {
  await page.getByRole('button', { name, exact: true }).click();
};

// Opens the combobox with this label and types into it, if there's something to type
const openCombobox =
  (label, text = '') =>
  async (page) => {
    const combobox = page.getByRole('combobox', { name: label, exact: true });
    await combobox.click();
    if (text) await combobox.fill(text);
  };

// Opens the console's search by its keys and types into it
const openPalette = (text) => async (page) => {
  await page.keyboard.press('ControlOrMeta+k');
  if (text) await page.getByRole('dialog').getByRole('combobox').fill(text);
};

// The calendar button in the field with this label
const openDatePicker = (label) => async (page) => {
  const field = page.locator('.ms-field', {
    has: page.getByText(label, { exact: true }),
  });
  await field.getByRole('button', { name: /^Choose/ }).click();
};

const SHOTS = [
  { name: 'console-deploys', route: 'console/deploys' },
  { name: 'console-settings', route: 'console/settings' },
  {
    name: 'console-theme-teal',
    route: 'console/settings',
    prepare: (page) => page.getByRole('radio', { name: 'Teal' }).check(),
  },
  { name: 'landing', route: 'landing' },
  { name: 'sign-in', route: 'sign-in' },
  { name: 'gallery-text', route: 'gallery/text' },
  { name: 'gallery-actions', route: 'gallery/actions' },
  { name: 'gallery-forms', route: 'gallery/forms' },
  { name: 'gallery-pickers', route: 'gallery/pickers' },
  ...[
    { name: 'date-picker', label: 'Due date' },
    { name: 'date-picker-range', label: 'Billing period' },
  ].map(({ name, label }) => ({
    name,
    route: 'gallery/forms',
    prepare: openDatePicker(label),
    isViewportOnly: true,
  })),
  { name: 'gallery-feedback', route: 'gallery/feedback' },
  { name: 'gallery-data', route: 'gallery/data' },
  { name: 'gallery-navigation', route: 'gallery/navigation' },
  ...[
    ['region', openCombobox('Region')],
    ['several', openCombobox('Notify')],
    ['custom-value', openCombobox('Notify', 'anna@kolvane.example')],
    ['thousand', openCombobox('Domain', 'gd')],
    ['select', openCombobox('Runtime')],
    ['loading', openCombobox('Repository', 'billing')],
    ['no-results', openCombobox('Reviewers', 'Zofia')],
    [
      'dialog',
      async (page) => {
        await page.getByRole('button', { name: 'Move the service' }).click();
        await openCombobox('New region')(page);
      },
    ],
  ].map(([name, prepare]) => ({
    name: `combobox-${name}`,
    route: 'gallery/pickers',
    prepare,
    isViewportOnly: true,
  })),
  ...[
    ['all', openPalette('')],
    ['found', openPalette('store')],
    ['no-results', openPalette('kubernetes')],
  ].map(([name, prepare]) => ({
    name: `palette-${name}`,
    route: 'console/deploys',
    prepare,
    isViewportOnly: true,
  })),
  ...[
    ['row', 'console/deploys', 'Retry failed card payments after 24 hours'],
    ['card', 'gallery/overlays', 'KOL-2026-118'],
  ].map(([name, route, text]) => ({
    name: `context-menu-${name}`,
    route,
    prepare: (page) => page.getByText(text).click({ button: 'right' }),
    isViewportOnly: true,
  })),
  {
    name: 'actions-split-button',
    route: 'gallery/actions',
    prepare: openWith('More ways to deploy'),
    isViewportOnly: true,
  },
  {
    name: 'data-selection-bar',
    route: 'gallery/data',
    async prepare(page) {
      await page.getByLabel('Select INV-0409').click();
      await page.getByLabel('Select INV-0402').click({ modifiers: ['Shift'] });
    },
    isViewportOnly: true,
  },
  ...['Dialog', 'Form', 'Confirm', 'Menu', 'Popover', 'Toast'].map((name) => ({
    name: `overlay-${name.toLowerCase()}`,
    route: 'gallery/overlays',
    prepare: openWith(name),
    isViewportOnly: true,
  })),
];

const MIME__BY_EXTENSION = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const appRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The build's folder: the one with its index.html */
const buildRoot = ['dist', 'dist/public', 'dist/public/web']
  .map((folder) => path.join(appRoot, folder))
  .find((folder) => existsSync(path.join(folder, 'index.html')));
if (!buildRoot) throw new Error('No build found: run `pnpm run build` first');

const server = createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = path.join(
    buildRoot,
    pathname === '/' ? 'index.html' : path.normalize(pathname),
  );
  if (!file.startsWith(buildRoot) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    'content-type':
      MIME__BY_EXTENSION[path.extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
});
await new Promise((resolve) => {
  server.listen(0, '127.0.0.1', resolve);
});
const origin = `http://127.0.0.1:${server.address().port}`;

mkdirSync(options.out, { recursive: true });
const only = options.only.split(',').filter(Boolean);
const shots = SHOTS.filter(
  ({ name }) => !only.length || only.some((part) => name.includes(part)),
);

const browser = await chromium.launch({ channel: 'chrome' });
const problems = [];

try {
  // A page per scheme and size, side by side: the shots of one page run in order
  await Promise.all(
    options.schemes.split(',').flatMap((scheme) =>
      options.sizes.split(',').map(async (size) => {
        const context = await browser.newContext({
          viewport: VIEWPORTS[size],
          colorScheme: scheme,
          deviceScaleFactor: 2,
          hasTouch: size !== 'desktop',
          isMobile: size !== 'desktop',
          reducedMotion: 'reduce',
        });
        // NOTE: one page at a time on purpose, so the browser isn't flooded
        /* eslint-disable no-await-in-loop */
        for (const { name, route, prepare, isViewportOnly } of shots) {
          const page = await context.newPage();
          const label = `${name}--${size}-${scheme}`;
          page.on('console', (message) => {
            if (message.type() === 'error')
              problems.push(`${label}: ${message.text()}`);
          });
          page.on('pageerror', (error) =>
            problems.push(`${label}: ${error.message}`),
          );
          await page.goto(`${origin}/#/${route}`);
          await page.waitForSelector('h1');
          await page.evaluate(() => document.fonts.ready);
          await prepare?.(page);
          // NOTE: a shot of the viewport is of what was opened, wherever it is on the page
          if (!isViewportOnly) await page.evaluate(() => window.scrollTo(0, 0));
          const overflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          if (overflow > 0) problems.push(`${label}: ${overflow}px too wide`);
          await page.screenshot({
            path: path.join(options.out, `${label}.png`),
            fullPage: !isViewportOnly,
          });
          // a theme picked in one shot is kept in the browser: the next one starts without it
          await page.evaluate(() => localStorage.clear());
          await page.close();
        }

        /* eslint-enable no-await-in-loop */
        await context.close();
      }),
    ),
  );
} finally {
  await browser.close();
  server.close();
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}

console.log(`${shots.length} screens → ${path.resolve(options.out)}`);
