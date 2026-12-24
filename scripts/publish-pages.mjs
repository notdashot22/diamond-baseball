import { cpSync, copyFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

copyFileSync('.pages/index.html', 'index.html');
mkdirSync('assets', { recursive: true });
const builtAssets = new Set(readdirSync('.pages/assets'));
for (const name of readdirSync('assets')) {
  const isGameBundle = name === 'index.js' || name === 'index.css' || /^index-[\w-]+\.(js|css)$/.test(name);
  if (isGameBundle && !builtAssets.has(name)) unlinkSync(join('assets', name));
}
cpSync('.pages/assets', 'assets', { recursive: true });
