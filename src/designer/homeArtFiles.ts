// The files in public/home/: gallery thumbnails (one per theme) and the
// background grid and close-up (one colour, used as CSS masks).
import type { ProcessProfile } from '../engine/index.ts';
import { GALLERY } from '../content/home-gallery.ts';
import { DEFAULT_LAYER_COLOURS, LAYER1_COLOURS, LAYER2_COLOURS } from '../content/layer-colours.ts';
import { BG_GRID_FILE, BG_ZOOM_FILE, thumbFile } from './homeArtPaths.ts';
import { backgroundGridSvg, backgroundZoomSvg, thumbnailSvg, type ThumbColours } from './homeArt.ts';

/** Card surface and muted line colours of styles.css (a test checks they match). */
export const THEME_SURFACE = { light: { surface: '#fbf8f2', line: '#6b6558' }, dark: { surface: '#1a1e23', line: '#9aa4b0' } };

export function thumbColours(theme: 'light' | 'dark'): ThumbColours {
  const holes = LAYER1_COLOURS.find((c) => c.id === DEFAULT_LAYER_COLOURS.holes)!;
  const mesh = LAYER2_COLOURS.find((c) => c.id === DEFAULT_LAYER_COLOURS.mesh)!;
  return { mesh: mesh[theme], holes: holes[theme], ...THEME_SURFACE[theme] };
}

/** The design behind the home page background (the first gallery design). */
export const BACKGROUND_SPEC = () => GALLERY[0].spec;


/** public/-relative path -> SVG text. */
export function homeArtFiles(profile: ProcessProfile): Map<string, string> {
  const files = new Map<string, string>();
  for (const g of GALLERY) {
    for (const theme of ['light', 'dark'] as const) files.set(thumbFile(g.id, theme), thumbnailSvg(g.spec, profile, thumbColours(theme)));
  }
  files.set(BG_GRID_FILE, backgroundGridSvg(BACKGROUND_SPEC(), profile));
  files.set(BG_ZOOM_FILE, backgroundZoomSvg(BACKGROUND_SPEC(), profile));
  return files;
}
