import { cpSync, copyFileSync, mkdirSync } from 'node:fs';

copyFileSync('.pages/index.html', 'index.html');
mkdirSync('assets', { recursive: true });
cpSync('.pages/assets', 'assets', { recursive: true });
