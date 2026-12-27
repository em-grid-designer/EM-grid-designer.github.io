// Write the home page art (gallery thumbnails, background) to public/home/,
// drawn by the same engine as the website:
//
//   node scripts/home-art.ts
//
// Run it after changing src/content/home-gallery.ts or the engine;
// src/content/home-gallery.test.ts fails while the files are out of date.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { ProcessProfile } from '../src/engine/index.ts';
import { homeArtFiles } from '../src/designer/homeArtFiles.ts';

const profile = JSON.parse(readFileSync(new URL('../src/config/process-profile.json', import.meta.url), 'utf8')) as ProcessProfile;
for (const [path, svg] of homeArtFiles(profile)) {
  const file = new URL(`../public/${path}`, import.meta.url);
  mkdirSync(dirname(file.pathname.replace(/^\/([A-Za-z]:)/, '$1')), { recursive: true });
  writeFileSync(file, svg);
  console.log(`public/${path}  ${(svg.length / 1024).toFixed(1)} kB`);
}
