import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GALLERY } from './home-gallery.ts';
import { PROFILE } from '../config/profile.ts';
import { buildDesign, runChecks, validateSpec } from '../engine/index.ts';
import { homeArtFiles, THEME_SURFACE } from '../designer/homeArtFiles.ts';
import { specFromHash, designerLink } from '../designer/specLink.ts';
import { contrast } from '../designer/layerColours.ts';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const block = (sel: string) => {
  const i = css.indexOf(`${sel} {`);
  return css.slice(i, css.indexOf('}', i));
};
const cssVar = (sel: string, name: string) => block(sel).match(new RegExp(`${name}:\\s*([^;]+);`))![1].trim();
const THEMES = [
  ['light', ':root'],
  ['dark', "[data-theme='dark']"],
] as const;

describe('home page gallery', () => {
  it('has 4-6 examples with unique ids and captions', () => {
    expect(GALLERY.length).toBeGreaterThanOrEqual(4);
    expect(GALLERY.length).toBeLessThanOrEqual(6);
    expect(new Set(GALLERY.map((g) => g.id)).size).toBe(GALLERY.length);
    for (const g of GALLERY) expect(g.caption.length, g.id).toBeLessThan(60);
  });

  it.each(GALLERY.map((g) => [g.id, g] as const))('%s passes all design checks (no failures, no foil-span warning)', (_id, g) => {
    expect(validateSpec(g.spec, PROFILE)).toEqual([]);
    const checks = runChecks(g.spec, PROFILE, buildDesign(g.spec, PROFILE));
    const bad = checks.filter((c) => c.status === 'fail' || (c.status === 'warn' && c.id.endsWith('foilspan')));
    expect(bad.map((c) => `${c.id}: ${c.detail}`)).toEqual([]);
    if (g.spec.designs[0].film.type !== 'bare') expect(checks.find((c) => c.id.endsWith('foilspan'))?.status).toBe('pass');
  });

  it('every example opens in the Designer from its link', () => {
    for (const g of GALLERY) {
      const r = specFromHash(designerLink(g.spec));
      expect(r && 'spec' in r ? r.spec : r, g.id).toEqual(g.spec);
    }
  });

  it('the art in public/home/ is up to date (run: node scripts/home-art.ts)', () => {
    const files = homeArtFiles(PROFILE);
    for (const [path, svg] of files) {
      const file = new URL(`../../public/${path}`, import.meta.url);
      expect(existsSync(file), `public/${path} missing`).toBe(true);
      expect(readFileSync(file, 'utf8') === svg, `public/${path} is out of date`).toBe(true);
    }
    const onDisk = readdirSync(new URL('../../public/home/', import.meta.url)).map((n) => `home/${n}`);
    expect(onDisk.sort()).toEqual([...files.keys()].sort());
  });

  it('thumbnail colours match styles.css', () => {
    for (const [t, sel] of THEMES) {
      expect(cssVar(sel, '--surface'), t).toBe(THEME_SURFACE[t].surface);
      expect(cssVar(sel, '--muted'), t).toBe(THEME_SURFACE[t].line);
    }
  });

  it('text on the background art keeps AA contrast (4.5:1) in both themes', () => {
    const art = [...css.matchAll(/--home-art:\s*(#[0-9a-f]{6});/g)].map((m) => m[1]);
    expect(art).toHaveLength(2);
    THEMES.forEach(([t, sel], k) => {
      // Text straight on the page background (title, intro, gallery heading); links and
      // captions sit on opaque cards (--surface).
      for (const name of ['--fg', '--muted']) {
        const c = contrast(cssVar(sel, name), art[k]);
        expect(c, `${t} ${name} on --home-art`).toBeGreaterThanOrEqual(4.5);
      }
      // Still visible as a picture, if faintly.
      expect(contrast(cssVar(sel, '--bg'), art[k]), `${t} art vs --bg`).toBeGreaterThan(1.05);
    });
  });
});
