/**
 * Runs an app on the packages as they are here, before they are published: puts the built files into the
 * app's installed copies of `@mainset/*`, and again after every rebuild.
 *
 * Copies, not symlinks: the packages then find the app's own React (one copy, or hooks break), and it also
 * works where a link can't, such as an app on Windows with this repository in WSL.
 *
 * Usage: node scripts/link-app.mjs <app dir> [--once | --unlink]
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  readFileSync,
  readdirSync,
  realpathSync,
  watch,
} from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PACKAGES_DIR = path.join(import.meta.dirname, '..', 'packages');
const PACKAGE_DIR_NAMES = ['ui-core', 'react'];
/** Marks a version as ours: `0.5.0+local.<time>`. It also tells webpack, which trusts versions, to read again */
const LOCAL_VERSION_MARK = '+local.';
/** A rebuild writes its files over some time: wait until it is quiet */
const QUIET_MS = 300;

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

const log = (message) =>
  console.log(`${new Date().toLocaleTimeString('en-GB')} ${message}`);

/** The folder of an installed package, looked up the way Node does: from the app upwards */
const findInstalledDir = (appDir, packageName) => {
  for (let dir = appDir; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', packageName);
    if (existsSync(candidate)) return realpathSync(candidate);
    if (dir === path.dirname(dir)) return null;
  }
};

/**
 * Whether the folder is an installed copy, `node_modules/@mainset/react`. In an app of this repository it is a link
 * to the source instead: replacing that would move the source away.
 */
const isInstalledCopy = (dir) =>
  path.basename(path.join(dir, '..', '..')) === 'node_modules';

/** Where the published copy waits while ours is in its place */
const getPublishedDir = (installedDir) =>
  path.join(
    path.dirname(installedDir),
    `.${path.basename(installedDir)}--published`,
  );

const isLinked = (installedDir) => {
  const manifestFile = path.join(installedDir, 'package.json');
  // NOTE: we write the manifest last, so without one it is a copy of ours that was interrupted
  if (!existsSync(manifestFile)) return true;
  return readJson(manifestFile).version.includes(LOCAL_VERSION_MARK);
};

/** Every file `npm publish` would send, relative to the package */
const listPublishedFiles = (packageDir) => {
  const output = execFileSync(
    'npm',
    ['pack', '--dry-run', '--json', '--ignore-scripts'],
    { cwd: packageDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  );
  const [report] = Object.values(JSON.parse(output));
  return report.files.map((file) => file.path);
};

const listBuiltFiles = (packageDir) => {
  const distDir = path.join(packageDir, 'dist');
  if (!existsSync(distDir)) return [];

  return readdirSync(distDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(packageDir, path.join(entry.parentPath, entry.name)),
    );
};

/** False in the middle of a build that emptied `dist` first */
const isBuilt = (packageDir, manifest) =>
  Object.values(manifest.exports)
    .flatMap((target) =>
      typeof target === 'string' ? [target] : Object.values(target),
    )
    .every((file) => existsSync(path.join(packageDir, file)));

/**
 * Calls back after every change in `dist`. A full build deletes that folder and makes a new one, which the old watcher
 * doesn't see: the folder above tells when to watch again (and keeps this script running in between).
 */
const watchDist = (packageDir, onChange) => {
  const distDir = path.join(packageDir, 'dist');
  let distWatcher;
  const watchAgain = () => {
    distWatcher?.close();
    distWatcher = existsSync(distDir)
      ? watch(distDir, { recursive: true }, onChange)
      : undefined;
    // NOTE: a folder that goes away while it is being read: the folder above reports it too
    distWatcher?.on('error', () => undefined);
    onChange();
  };

  watch(packageDir, (_event, name) => {
    if (name === 'dist') watchAgain();
  });
  watchAgain();
};

/** Keeps one installed package equal to the one here */
const createPackageLink = (packageDir, installedDir) => {
  // NOTE: starts with the files of an earlier run, unread: those that aren't built any more go away in the first sync,
  // and a dev server that runs meanwhile never finds the others missing
  const hashByFile = new Map(
    listBuiltFiles(installedDir).map((file) => [file, null]),
  );
  const otherFiles = listPublishedFiles(packageDir).filter(
    (file) => !file.startsWith('dist/') && file !== 'package.json',
  );

  const sync = async () => {
    const manifest = readJson(path.join(packageDir, 'package.json'));
    if (!isBuilt(packageDir, manifest)) return null;

    const files = [...otherFiles, ...listBuiltFiles(packageDir)];
    const removedFiles = [...hashByFile.keys()].filter(
      (file) => !files.includes(file),
    );
    const isChangedByFile = await Promise.all(
      files.map(async (file) => {
        const content = await readFile(path.join(packageDir, file));
        const hash = createHash('sha1').update(content).digest('hex');
        if (hashByFile.get(file) === hash) return false;

        const target = path.join(installedDir, file);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, content);
        hashByFile.set(file, hash);

        return true;
      }),
    );
    await Promise.all(
      removedFiles.map(async (file) => {
        await rm(path.join(installedDir, file), { force: true });
        hashByFile.delete(file);
      }),
    );

    const changedCount =
      isChangedByFile.filter(Boolean).length + removedFiles.length;
    if (changedCount === 0) return 0;

    // NOTE: last, so that a bundler that sees the new version finds every file in place
    const localManifest = JSON.stringify(
      {
        ...manifest,
        version: `${manifest.version}${LOCAL_VERSION_MARK}${Date.now()}`,
      },
      null,
      2,
    ).replaceAll('"workspace:^"', `"^${manifest.version}"`);
    await writeFile(path.join(installedDir, 'package.json'), localManifest);

    return changedCount;
  };

  return { sync };
};

const link = async (packageDir, installedDir) => {
  const publishedDir = getPublishedDir(installedDir);
  if (!isLinked(installedDir)) {
    // NOTE: moved away, never written over: pnpm's files are hard links into its store, shared with other apps
    await rm(publishedDir, { recursive: true, force: true });
    await rename(installedDir, publishedDir);
  }

  await mkdir(installedDir, { recursive: true });

  return createPackageLink(packageDir, installedDir);
};

const unlink = async (installedDir) => {
  const publishedDir = getPublishedDir(installedDir);
  if (!isLinked(installedDir) || !existsSync(publishedDir)) return false;
  await rm(installedDir, { recursive: true, force: true });
  await rename(publishedDir, installedDir);
  return true;
};

const args = process.argv.slice(2);
const appArg = args.find((arg) => !arg.startsWith('--'));
if (!appArg || !existsSync(path.join(appArg, 'package.json'))) {
  console.error(
    'Usage: node scripts/link-app.mjs <app dir> [--once | --unlink]\n<app dir> is the folder with the app’s package.json',
  );
  process.exit(1);
}

const appDir = realpathSync(appArg);

const linkPackage = async (dirName) => {
  const packageDir = path.join(PACKAGES_DIR, dirName);
  const { name } = readJson(path.join(packageDir, 'package.json'));
  const installedDir = findInstalledDir(appDir, name);
  if (!installedDir)
    throw new Error(`${name} is not installed in ${appDir}: install it first`);
  if (!isInstalledCopy(installedDir))
    throw new Error(
      `${name} in ${appDir} is already a link, to ${installedDir}: nothing to do`,
    );

  if (args.includes('--unlink')) {
    const isRestored = await unlink(installedDir);
    log(`${name}: ${isRestored ? 'published copy is back' : 'was not linked'}`);

    return;
  }

  const packageLink = await link(packageDir, installedDir);
  const fileCount = await packageLink.sync();
  if (fileCount === null)
    throw new Error(`${name} is not built: run \`pnpm run build:packages\``);
  log(`${name}: ${fileCount} files → ${installedDir}`);
  if (args.includes('--once')) return;

  let timer;
  let syncing = Promise.resolve();
  watchDist(packageDir, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      syncing = syncing
        .then(() => packageLink.sync())
        .then((changedCount) => {
          if (changedCount) log(`${name}: ${changedCount} files changed`);
        })
        // NOTE: a file that went away mid-read, in a rebuild: the next change syncs it
        .catch((error) => log(`${name}: ${error.message}`));
    }, QUIET_MS);
  });
};

try {
  await Promise.all(PACKAGE_DIR_NAMES.map(linkPackage));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (!args.includes('--once') && !args.includes('--unlink'))
  log('Watching for rebuilds. Keep `pnpm run dev` running beside this.');
