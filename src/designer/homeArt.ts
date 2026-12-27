// Home page art drawn by the engine: gallery thumbnails and the faint
// background grid. Pure TypeScript (no DOM): scripts/home-art.ts writes the
// SVG files to public/home/, and src/content/home-gallery.test.ts checks
// they are up to date. The page only loads the static files, so the engine
// is not needed for the first paint.
import type { DesignSpec, HoleFilm, ProcessProfile, Pt } from '../engine/index.ts';
import { buildDesign, filmFieldDiameter, filmLattice, flattenLayer, holePolygon, holeXY, isHoleFilm, signedArea } from '../engine/index.ts';

export interface ThumbColours {
  mesh: string;
  holes: string;
  /** Inset background (the card surface). */
  surface: string;
  /** Inset ring and marker. */
  line: string;
}

interface Geometry {
  outerR: number;
  meshR: number;
  mesh: Pt[][];
  /** Layer-1 shapes inside the grid cell (bare-mesh openings). */
  openings: Pt[][];
  film: HoleFilm | null;
  fieldR: number;
}

function geometry(spec: DesignSpec, profile: ProcessProfile): Geometry {
  const r = buildDesign(spec, profile, { gridOnly: true });
  const d = spec.designs[0];
  const cell = r.designs[0].cell;
  return {
    outerR: r.grid.outerR,
    meshR: r.designs[0].grid.meshR,
    mesh: flattenLayer(r.library, cell, 'mesh'),
    openings: d.film.type === 'bare' ? flattenLayer(r.library, cell, 'holes') : [],
    film: isHoleFilm(d.film) ? d.film : null,
    fieldR: filmFieldDiameter(d.grid.diameter, profile) / 2,
  };
}

const num = (v: number, step: number) => {
  const q = Math.round(v / step) * step;
  const s = step >= 1 ? String(Math.round(q)) : q.toFixed(Math.max(0, Math.ceil(-Math.log10(step))));
  return s === '-0' ? '0' : s.replace(/^(-?)0\./, '$1.');
};

/**
 * SVG path data of closed rings (y flipped: GDS y up, SVG y down), each turned
 * counter-clockwise in GDS space so overlapping shapes stay filled (non-zero).
 */
function pathData(polys: readonly (readonly Pt[])[], step: number, dx = 0, dy = 0, scale = 1): string {
  const out: string[] = [];
  for (const p of polys) {
    if (p.length < 3) continue;
    const pts = signedArea(p as Pt[]) < 0 ? [...p].reverse() : p;
    let s = '';
    let px = 0;
    let py = 0;
    pts.forEach(([x, y], k) => {
      const X = Math.round(((x - dx) * scale) / step);
      const Y = Math.round((-(y - dy) * scale) / step);
      if (k === 0) s += `M${num(X * step, step)} ${num(Y * step, step)}`;
      else if (X !== px || Y !== py) s += `l${num((X - px) * step, step)} ${num((Y - py) * step, step)}`;
      px = X;
      py = Y;
    });
    out.push(s + 'z');
  }
  return out.join('');
}

function bbox(p: readonly Pt[]): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of p) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

/** Non-zero winding test against the mesh shapes. */
function inMesh(polys: readonly Pt[][], boxes: [number, number, number, number][], x: number, y: number): boolean {
  for (let i = 0; i < polys.length; i++) {
    const b = boxes[i];
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    const p = polys[i];
    let w = 0;
    for (let k = 0, j = p.length - 1; k < p.length; j = k++) {
      const [xa, ya] = p[j];
      const [xb, yb] = p[k];
      if (ya <= y ? yb > y && (xb - xa) * (y - ya) - (x - xa) * (yb - ya) > 0 : yb <= y && (xb - xa) * (y - ya) - (x - xa) * (yb - ya) < 0) w += ya <= y ? 1 : -1;
    }
    if (w !== 0) return true;
  }
  return false;
}

/**
 * A point on a window edge for the close-up: walk out from the centre at the
 * given angle and stop at the first change between mesh and open foil.
 */
function edgePoint(g: Geometry, angle: number): Pt {
  const boxes = g.mesh.map(bbox);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const step = 0.5;
  let prev: boolean | null = null;
  for (let r = g.meshR * 0.3; r < g.meshR * 0.95; r += step) {
    const now = inMesh(g.mesh, boxes, r * c, r * s);
    if (prev !== null && now !== prev) return [r * c, r * s];
    prev = now;
  }
  return [g.meshR * 0.5 * c, g.meshR * 0.5 * s];
}

/** Holes of the film inside a square of half-width h around p (film-local = grid-local). */
function holesAround(film: HoleFilm, p: Pt, h: number): Pt[][] {
  const lat = filmLattice(film);
  const shape = holePolygon(film);
  const reach = Math.max(...shape.map(([x, y]) => Math.hypot(x, y)));
  const out: Pt[][] = [];
  const along = lat.axis === 'x' ? lat.px : lat.py;
  const across = lat.axis === 'x' ? lat.py : lat.px;
  const [u, v] = lat.axis === 'x' ? [p[0], p[1]] : [p[1], p[0]];
  for (let a = Math.floor((v - h - reach) / across); a <= Math.ceil((v + h + reach) / across); a++) {
    for (let b = Math.floor((u - h - reach) / along) - 1; b <= Math.ceil((u + h + reach) / along) + 1; b++) {
      const [x, y] = holeXY(lat, a, b);
      if (Math.abs(x - p[0]) > h + reach || Math.abs(y - p[1]) > h + reach) continue;
      out.push(shape.map(([sx, sy]) => [sx + x, sy + y] as Pt));
    }
  }
  return out;
}

/** Close-up of the film and mesh around point p, drawn in a circle of radius R at (cx, cy) (SVG units). */
function closeUp(g: Geometry, p: Pt, half: number, cx: number, cy: number, R: number, col: { mesh: string; holes: string; surface: string; line: string }, id: string, lineWidth: number): string {
  const scale = R / half;
  const inCrop = (poly: readonly Pt[]) => {
    const b = bbox(poly);
    return b[2] >= p[0] - half * 1.5 && b[0] <= p[0] + half * 1.5 && b[3] >= p[1] - half * 1.5 && b[1] <= p[1] + half * 1.5;
  };
  const step = Math.max(0.01, R / 400);
  const holes = g.film ? holesAround(g.film, p, half * 1.5) : [];
  const mesh = g.mesh.filter(inCrop);
  return (
    `<clipPath id="${id}"><circle cx="${num(cx, 0.1)}" cy="${num(cy, 0.1)}" r="${num(R, 0.1)}"/></clipPath>` +
    `<circle cx="${num(cx, 0.1)}" cy="${num(cy, 0.1)}" r="${num(R, 0.1)}" fill="${col.surface}"/>` +
    // The clip sits on an untransformed group: a clip path is read in the
    // coordinates of the element that uses it, transform included.
    `<g clip-path="url(#${id})"><g transform="translate(${num(cx, 0.1)} ${num(cy, 0.1)})">` +
    (holes.length ? `<path fill="${col.holes}" d="${pathData(holes, step, p[0], p[1], scale)}"/>` : '') +
    `<path fill="${col.mesh}" d="${pathData(mesh, step, p[0], p[1], scale)}"/>` +
    `</g></g>` +
    `<circle cx="${num(cx, 0.1)}" cy="${num(cy, 0.1)}" r="${num(R, 0.1)}" fill="none" stroke="${col.line}" stroke-width="${num(lineWidth, 0.1)}"/>`
  );
}

/** Close-up angle (towards the inset, bottom right) and its width in film pitches. */
const ZOOM_ANGLE = (-40 * Math.PI) / 180;
const ZOOM_PITCHES = 7;

function zoomHalf(g: Geometry): number {
  if (!g.film) return 60;
  const lat = filmLattice(g.film);
  return (ZOOM_PITCHES * Math.max(lat.px, lat.py)) / 2;
}

/**
 * Gallery thumbnail: the whole grid (mesh over a faint film disc) and, for
 * films with holes, a close-up circle at the bottom right.
 */
export function thumbnailSvg(spec: DesignSpec, profile: ProcessProfile, col: ThumbColours, px = 200): string {
  const g = geometry(spec, profile);
  const R = g.outerR;
  const pad = R * 0.04;
  const view = `${num(-R - pad, 1)} ${num(-R - pad, 1)} ${num(2 * (R + pad), 1)} ${num(2 * (R + pad), 1)}`;
  const step = 2;
  const parts: string[] = [];
  if (g.film) parts.push(`<circle r="${num(Math.min(g.fieldR, R), 1)}" fill="${col.holes}" fill-opacity=".16"/>`);
  if (g.openings.length) parts.push(`<path fill="${col.holes}" fill-opacity=".16" d="${pathData(g.openings, step)}"/>`);
  parts.push(`<path fill="${col.mesh}" d="${pathData(g.mesh, step)}"/>`);
  if (g.film) {
    const p = edgePoint(g, ZOOM_ANGLE);
    const ir = R * 0.36;
    const icx = R + pad - ir - R * 0.01;
    const icy = R + pad - ir - R * 0.01;
    const mark = zoomHalf(g) * 4;
    parts.push(`<circle cx="${num(p[0], 1)}" cy="${num(-p[1], 1)}" r="${num(mark, 1)}" fill="none" stroke="${col.line}" stroke-width="${num(R * 0.012, 1)}"/>`);
    parts.push(closeUp(g, p, zoomHalf(g), icx, icy, ir, col, 'z', R * 0.014));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${px}" height="${px}">${parts.join('')}</svg>\n`;
}

/** Background grid: one colour (used as a CSS mask, so the page colours it per theme). */
export function backgroundGridSvg(spec: DesignSpec, profile: ProcessProfile): string {
  const g = geometry(spec, profile);
  const R = g.outerR;
  const view = `${num(-R, 1)} ${num(-R, 1)} ${num(2 * R, 1)} ${num(2 * R, 1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}"><path d="${pathData(g.mesh, 2)}"/></svg>\n`;
}

/** Background close-up (magnifier) of the same grid's foil holes at a window edge; one colour (CSS mask). */
export function backgroundZoomSvg(spec: DesignSpec, profile: ProcessProfile): string {
  const g = geometry(spec, profile);
  const p = edgePoint(g, ZOOM_ANGLE);
  const R = 100;
  const body = closeUp(g, p, zoomHalf(g), 0, 0, R - 2, { mesh: '#000', holes: '#000', surface: 'none', line: '#000' }, 'zb', 2.5);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-R} ${-R} ${2 * R} ${2 * R}">${body}</svg>\n`;
}
