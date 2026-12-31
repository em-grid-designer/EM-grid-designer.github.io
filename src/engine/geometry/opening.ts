// Slot grid and hole grid (layer 2): one centred opening in an otherwise solid
// disc. Built from simple shapes, no booleans, like the other meshes:
//
//   * Slot grid, capsule (default) or rectangle with rounded corners: the
//     opening is convex and centred, so the gold around it is a ring of
//     pieces from the opening outline out to the clip circle, on shared
//     angles (as for the hole grid; the outline point at each angle is found
//     on the ray from the centre). With corner radius 0 (sharp rectangle) the
//     gold is four pieces (above, below, left, right), each clipped (exact
//     convex clip) to the clip circle.
//   * Hole grid: the gold around the circle is a ring of pieces from the
//     opening polygon out to the clip circle, on shared angles.
//
// The opening must lie inside the mesh radius (validateSpec), so it never
// reaches the rim with the institution name and the design ID dots.
import type { Pt } from '../types.ts';
import type { HoleGridMesh, SlotGridMesh } from '../spec.ts';
import { slotCornerRadius } from '../spec.ts';
import { circle, circleVertexCount, clipConvex, signedArea } from './polygon.ts';
import type { MeshBuild, MeshOptions } from './mesh.ts';

const CLIP_VERTICES = 512;
/** Max distance between the round opening's chords and its circle, µm. */
export const OPENING_SAG = 0.01;
/** Segments per gold piece around a round opening. */
const SEGMENTS_PER_PIECE = 8;

const rect = (x1: number, y1: number, x2: number, y2: number): Pt[] => [
  [x1, y1],
  [x2, y1],
  [x2, y2],
  [x1, y2],
];

/** Vertex count of a hole grid's round opening (multiple of SEGMENTS_PER_PIECE). */
export function openingVertexCount(r: number): number {
  const n = circleVertexCount(r, OPENING_SAG, 256, 4096);
  return Math.ceil(n / SEGMENTS_PER_PIECE) * SEGMENTS_PER_PIECE;
}

/** Inside the rectangle (half sizes hx, hy) with corner radius r, centred at the origin. */
function inRounded(x: number, y: number, hx: number, hy: number, r: number): boolean {
  const dx = Math.max(Math.abs(x) - (hx - r), 0);
  const dy = Math.max(Math.abs(y) - (hy - r), 0);
  return Math.abs(x) <= hx && Math.abs(y) <= hy && dx * dx + dy * dy <= r * r;
}

/** Outline point of the rounded rectangle on the ray at angle a (convex, so one crossing). */
function rayPoint(a: number, hx: number, hy: number, r: number): Pt {
  const c = Math.cos(a);
  const s = Math.sin(a);
  let lo = 0;
  let hi = Math.hypot(hx, hy) + 1;
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if (inRounded(m * c, m * s, hx, hy, r)) lo = m;
    else hi = m;
  }
  return [lo * c, lo * s];
}

/** Rectangle with rounded corners (r = width / 2: a capsule) as a polygon, counter-clockwise. */
export function roundedRectPolygon(hx: number, hy: number, r: number): Pt[] {
  if (r <= 0) return rect(-hx, -hy, hx, hy);
  const per = Math.max(4, Math.ceil(circleVertexCount(r, OPENING_SAG, 16, 4096) / 4));
  const corners: [number, number, number][] = [
    [hx - r, hy - r, 0],
    [-hx + r, hy - r, Math.PI / 2],
    [-hx + r, -hy + r, Math.PI],
    [hx - r, -hy + r, (3 * Math.PI) / 2],
  ];
  const pts: Pt[] = [];
  for (const [cx, cy, a0] of corners) {
    for (let k = 0; k <= per; k++) {
      const a = a0 + ((Math.PI / 2) * k) / per;
      const p: Pt = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const q = pts[pts.length - 1];
      if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9) pts.push(p);
    }
  }
  const first = pts[0];
  const last = pts[pts.length - 1];
  if (Math.hypot(first[0] - last[0], first[1] - last[1]) <= 1e-9) pts.pop();
  return pts;
}

export function buildSlotGrid(mesh: SlotGridMesh, opt: MeshOptions): MeshBuild {
  const hx = mesh.length / 2;
  const hy = mesh.width / 2;
  const r = slotCornerRadius(mesh);
  const boundaries: MeshBuild['boundaries'] = [];
  let window: Pt[];
  if (r <= 0) {
    // Sharp rectangle: four pieces clipped to the circle.
    const clipPoly = circle(0, 0, opt.clipRadius, CLIP_VERTICES);
    const big = opt.clipRadius + 1;
    const add = (pts: Pt[]) => {
      const c = clipConvex(pts, clipPoly);
      if (c.length) boundaries.push({ layer: 'mesh', pts: c });
    };
    add(rect(-big, hy, big, big)); // above
    add(rect(-big, -big, big, -hy)); // below
    add(rect(-big, -hy, -hx, hy)); // left
    add(rect(hx, -hy, big, hy)); // right
    window = rect(-hx, -hy, hx, hy);
  } else {
    // Ring of pieces on shared angles: outline point and clip-circle point at each angle.
    const n = openingVertexCount(opt.clipRadius);
    window = Array.from({ length: n }, (_, k) => rayPoint((2 * Math.PI * k) / n, hx, hy, r));
    const outer = circle(0, 0, opt.clipRadius, n);
    for (let s = 0; s < n; s += SEGMENTS_PER_PIECE) {
      const idx = Array.from({ length: SEGMENTS_PER_PIECE + 1 }, (_, k) => (s + k) % n);
      const pts: Pt[] = [...idx.map((k) => outer[k]), ...[...idx].reverse().map((k) => window[k])];
      boundaries.push({ layer: 'mesh', pts: signedArea(pts) < 0 ? pts.reverse() : pts });
    }
  }
  if (opt.openingOffset !== undefined) {
    // The opening grown or shrunk by the offset, never past the mesh radius.
    const d = opt.openingOffset;
    const grown = roundedRectPolygon(hx + d, hy + d, Math.max(0, r + d));
    const c = clipConvex(grown, circle(0, 0, opt.meshRadius, CLIP_VERTICES));
    if (c.length) boundaries.push({ layer: 'holes', pts: c });
  }
  const area = Math.abs(signedArea(window));
  return { cells: [], boundaries, refs: [], arrays: [], windowPoly: window, windowCenters: [], windowArea: area, windowPolys: [window], openArea: area };
}

export function buildHoleGrid(mesh: HoleGridMesh, opt: MeshOptions): MeshBuild {
  const r = mesh.diameter / 2;
  const n = openingVertexCount(opt.clipRadius);
  const window = circle(0, 0, r, n);
  // Outer edge on the clip circle, which lies inside the rim (the rim covers the rest).
  const outer = circle(0, 0, opt.clipRadius, n);
  const boundaries: MeshBuild['boundaries'] = [];
  for (let s = 0; s < n; s += SEGMENTS_PER_PIECE) {
    const idx = Array.from({ length: SEGMENTS_PER_PIECE + 1 }, (_, k) => (s + k) % n);
    const pts: Pt[] = [...idx.map((k) => outer[k]), ...[...idx].reverse().map((k) => window[k])];
    boundaries.push({ layer: 'mesh', pts: signedArea(pts) < 0 ? pts.reverse() : pts });
  }
  if (opt.openingOffset !== undefined) {
    // Grown or shrunk circle, never past the mesh radius.
    const ro = Math.min(r + opt.openingOffset, opt.meshRadius);
    boundaries.push({ layer: 'holes', pts: circle(0, 0, ro, openingVertexCount(ro)) });
  }
  const area = Math.abs(signedArea(window));
  return { cells: [], boundaries, refs: [], arrays: [], windowPoly: window, windowCenters: [], windowArea: area, windowPolys: [window], openArea: area };
}
