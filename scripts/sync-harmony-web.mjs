import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');
const distDir = path.join(repoRoot, 'dist');
const targetProjectDir = process.env.HARMONY_PROJECT_DIR
  ? path.resolve(process.env.HARMONY_PROJECT_DIR)
  : path.join(repoRoot, 'harmony');
const targetDir = path.join(
  targetProjectDir,
  'entry',
  'src',
  'main',
  'resources',
  'rawfile',
  'web',
);
const manifestPath = path.join(targetDir, 'sync-manifest.json');

async function ensureDistExists() {
  try {
    const distStats = await stat(distDir);
    if (!distStats.isDirectory()) {
      throw new Error('dist is not a directory');
    }
  } catch (error) {
    throw new Error(
      `Missing Vite build output at ${distDir}. Run "npm run build" before syncing.`,
      { cause: error },
    );
  }
}

async function countFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const counts = await Promise.all(
    entries.map(async entry => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        return countFiles(fullPath);
      }

      return 1;
    }),
  );

  return counts.reduce((total, count) => total + count, 0);
}

async function inlineDistAssets(targetRoot) {
  const indexPath = path.join(targetRoot, 'index.html');
  let html = await readFile(indexPath, 'utf8');
  const inlinedAssets = [];

  const stylesheetMatches = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g)];
  for (const match of stylesheetMatches) {
    const href = match[1];
    const assetPath = path.join(targetRoot, href.replace(/^\.\//, ''));
    const css = await readFile(assetPath, 'utf8');
    html = html.replace(match[0], () => `<style>\n${css}\n</style>`);
    inlinedAssets.push(href);
  }

  const scriptMatches = [...html.matchAll(/<script[^>]+src="([^"]+)"[^>]*><\/script>/g)];
  for (const match of scriptMatches) {
    const src = match[1];
    const assetPath = path.join(targetRoot, src.replace(/^\.\//, ''));
    const js = await readFile(assetPath, 'utf8');
    const scriptTag = match[0].includes('type="module"')
      ? `<script type="module">\n${js}\n</script>`
      : `<script>\n${js}\n</script>`;
    html = html.replace(match[0], () => scriptTag);
    inlinedAssets.push(src);
  }

  await writeFile(indexPath, html);
  await rm(path.join(targetRoot, 'assets'), { recursive: true, force: true });

  return inlinedAssets;
}

async function main() {
  await ensureDistExists();
  await rm(targetDir, { recursive: true, force: true });
  await mkdir(targetDir, { recursive: true });
  await cp(distDir, targetDir, { recursive: true });
  const inlinedAssets = await inlineDistAssets(targetDir);

  const fileCount = await countFiles(targetDir);
  await writeFile(
    manifestPath,
    JSON.stringify(
      {
        source: 'dist',
        syncedAt: new Date().toISOString(),
        fileCount,
        inlinedAssets,
      },
      null,
      2,
    ),
  );

  console.log(`Synced ${fileCount} files into ${targetDir}`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
