// The script that runs an app on the packages as they are here. Each test has a repository and an app
// of its own in a temporary folder, with two small packages in the place of the real ones.
import { spawn, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const SCRIPT = join(import.meta.dirname, '../link-app.mjs');
const WAITING = { timeout: 15_000, interval: 50 };

// NOTE: every run asks npm twice what it would publish, which takes seconds on a busy computer
vi.setConfig({ testTimeout: 60_000 });

let dir: string;

const write = (path: string, text: string) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
};

const read = (path: string) => readFileSync(join(dir, path), 'utf8');
const has = (path: string) => existsSync(join(dir, path));

const INSTALLED = 'app/node_modules/@mainset';
const versionOf = (name: string) =>
  (JSON.parse(read(`${INSTALLED}/${name}/package.json`)) as { version: string })
    .version;

/** The same manifest, as it is in the repository and as it was published */
const manifest = (name: string, version: string) =>
  JSON.stringify({
    name: `@mainset/${name}`,
    version,
    files: ['dist'],
    exports: { '.': { import: './dist/index.mjs' } },
  });

const argsOf = (...flags: string[]) => [
  join(dir, 'repo/scripts/link-app.mjs'),
  join(dir, 'app'),
  ...flags,
];
const run = (...flags: string[]) => {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    argsOf(...flags),
    { encoding: 'utf8' },
  );

  return { status, output: stdout + stderr };
};

beforeEach(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'link-app-')));
  mkdirSync(join(dir, 'repo/scripts'), { recursive: true });
  cpSync(SCRIPT, join(dir, 'repo/scripts/link-app.mjs'));
  write('app/package.json', '{}');
  for (const name of ['ui-core', 'react']) {
    write(`repo/packages/${name}/package.json`, manifest(name, '1.1.0'));
    write(`repo/packages/${name}/dist/index.mjs`, `local ${name}`);
    write(`${INSTALLED}/${name}/package.json`, manifest(name, '1.0.0'));
    write(`${INSTALLED}/${name}/dist/index.mjs`, `published ${name}`);
    write(`${INSTALLED}/${name}/dist/old.mjs`, 'published only');
  }
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('link-app --once', () => {
  it('puts the built files in the place of the published ones, under a version of their own', () => {
    expect(run('--once').status).toBe(0);

    for (const name of ['ui-core', 'react']) {
      expect(read(`${INSTALLED}/${name}/dist/index.mjs`)).toBe(`local ${name}`);
      expect(has(`${INSTALLED}/${name}/dist/old.mjs`)).toBe(false);
      expect(versionOf(name)).toMatch(/^1\.1\.0\+local\.\d+$/u);
    }
  });

  it('a second run takes away what is not built any more', () => {
    write('repo/packages/react/dist/gone.mjs', 'soon gone');
    run('--once');
    expect(has(`${INSTALLED}/react/dist/gone.mjs`)).toBe(true);

    rmSync(join(dir, 'repo/packages/react/dist/gone.mjs'));
    run('--once');
    expect(has(`${INSTALLED}/react/dist/gone.mjs`)).toBe(false);
    expect(read(`${INSTALLED}/react/dist/index.mjs`)).toBe('local react');
  });

  it('refuses a package that is not built', () => {
    rmSync(join(dir, 'repo/packages/react/dist'), { recursive: true });

    const { status, output } = run('--once');
    expect(status).toBe(1);
    expect(output).toContain('@mainset/react is not built');
  });
});

describe('link-app --unlink', () => {
  it('puts the published copy back, as it was', () => {
    run('--once');
    run('--once');

    expect(run('--unlink').output).toContain('published copy is back');
    for (const name of ['ui-core', 'react']) {
      expect(versionOf(name)).toBe('1.0.0');
      expect(read(`${INSTALLED}/${name}/dist/index.mjs`)).toBe(
        `published ${name}`,
      );
      expect(has(`${INSTALLED}/${name}/dist/old.mjs`)).toBe(true);
      expect(has(`${INSTALLED}/.${name}--published`)).toBe(false);
    }
  });

  it('leaves an app alone that was not linked', () => {
    const { status, output } = run('--unlink');
    expect(status).toBe(0);
    expect(output).toContain('was not linked');
    expect(versionOf('react')).toBe('1.0.0');
  });
});

describe('link-app refuses', () => {
  it('a folder without an app', () => {
    rmSync(join(dir, 'app/package.json'));

    const { status, output } = run('--once');
    expect(status).toBe(1);
    expect(output).toContain('Usage:');
  });

  it('an app that has not installed the packages', () => {
    rmSync(join(dir, INSTALLED, 'react'), { recursive: true });

    const { status, output } = run('--once');
    expect(status).toBe(1);
    expect(output).toContain('@mainset/react is not installed');
  });

  it('a link to the source, which it would move away', () => {
    rmSync(join(dir, INSTALLED, 'react'), { recursive: true });
    symlinkSync(
      join(dir, 'repo/packages/react'),
      join(dir, INSTALLED, 'react'),
      'dir',
    );

    const { status, output } = run('--once');
    expect(status).toBe(1);
    expect(output).toContain('is already a link');
    expect(read('repo/packages/react/dist/index.mjs')).toBe('local react');
  });
});

describe('link-app', () => {
  it('follows every rebuild, also one that deletes `dist` first', async () => {
    const script = spawn(process.execPath, argsOf(), {
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    let output = '';
    script.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    const installed = `${INSTALLED}/react/dist/index.mjs`;

    try {
      await vi.waitFor(() => expect(output).toContain('Watching'), WAITING);

      write('repo/packages/react/dist/index.mjs', 'changed');
      await vi.waitFor(() => expect(read(installed)).toBe('changed'), WAITING);

      rmSync(join(dir, 'repo/packages/react/dist'), { recursive: true });
      // The app keeps working while there is nothing new yet
      expect(read(installed)).toBe('changed');
      write('repo/packages/react/dist/index.mjs', 'built again');
      await vi.waitFor(
        () => expect(read(installed)).toBe('built again'),
        WAITING,
      );

      write('repo/packages/react/dist/index.mjs', 'and changed');
      await vi.waitFor(
        () => expect(read(installed)).toBe('and changed'),
        WAITING,
      );
    } finally {
      script.kill();
    }
  });
});
