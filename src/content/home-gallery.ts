// Example designs in the home page gallery. Each opens in the Designer;
// the thumbnails in public/home/ are drawn by the engine from these specs
// (regenerate with: node scripts/home-art.ts). src/content/home-gallery.test.ts
// checks that every design passes all design checks (no failures, no
// foil-span warning) and that the thumbnails are up to date.
// REVIEW: choice of examples and captions.
import type { DesignSpec } from '../engine/spec.ts';
import type { FilmType, MeshType } from '../engine/params.ts';
import { defaultSpec } from '../engine/spec.ts';
import { defaultFilm, defaultMesh } from '../engine/params.ts';

export interface GalleryItem {
  id: string;
  caption: string;
  spec: DesignSpec;
}

function example(name: string, mesh: MeshType, film: FilmType, tweak?: (s: DesignSpec) => void): DesignSpec {
  const s = defaultSpec();
  s.name = name;
  s.designs[0].grid.mesh = defaultMesh(mesh);
  s.designs[0].film = defaultFilm(film);
  tweak?.(s);
  return s;
}

export const GALLERY: GalleryItem[] = [
  {
    id: 'square-r2-1',
    caption: '200 mesh square, R2/1 round holes',
    spec: example('200 mesh square, R2/1 holes', 'square', 'round'),
  },
  {
    id: 'hex-elongated',
    caption: 'Hexagonal mesh, 2 × 6 µm elongated holes',
    spec: example('Hex mesh, elongated holes', 'hex', 'elongated'),
  },
  {
    id: 'radial-r2-1',
    caption: 'Radial grid, R2/1 round holes',
    spec: example('Radial grid, R2/1 holes', 'radial', 'round'),
  },
  {
    id: 'bars-r2-1',
    caption: 'Parallel bars, R2/1 round holes',
    spec: example('Parallel bars, R2/1 holes', 'bars', 'round'),
  },
  {
    id: 'slot-bare',
    caption: 'Slot grid, bare (no foil)',
    spec: example('Slot grid, bare', 'slot', 'bare'),
  },
];
