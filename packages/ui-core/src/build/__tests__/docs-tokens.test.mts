import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildStylesheet } from '../index.mjs';

const packagesDir = path.join(import.meta.dirname, '../../../..');

// Every guide of both packages, by its path in `packages/`
const guides = ['ui-core', 'react'].flatMap((name) => [
  `${name}/README.md`,
  ...readdirSync(path.join(packagesDir, name, 'docs')).map(
    (file) => `${name}/docs/${file}`,
  ),
]);

const tokenNames = (text: string) => text.match(/--ms-[\w-]*\w/g) ?? [];

// Names the guides use for a token that isn't there, on purpose
const COUNTER_EXAMPLES = new Set([
  '--ms-button-bg',
  '--ms-button-radius',
  '--ms-color-bg-overlay',
]);

describe('docs', () => {
  it('name only tokens the stylesheet has', async () => {
    const css = await buildStylesheet();
    const names = [...new Set(tokenNames(css))];
    // NOTE: a family (`--ms-control-*`, `--ms-tone-{role}`) is written up to its variable part
    const isKnown = (name: string) =>
      COUNTER_EXAMPLES.has(name) ||
      names.some((known) => known.startsWith(name));

    const unknown = guides.flatMap((guide) =>
      tokenNames(readFileSync(path.join(packagesDir, guide), 'utf8'))
        .filter((name) => !isKnown(name))
        .map((name) => `${guide}: ${name}`),
    );

    expect(unknown).toEqual([]);
  });
});
