import { describe, expect, it } from 'vitest';
import { buildSlotGrid, roundedRectPolygon } from './opening.ts';
import { signedArea } from './polygon.ts';
import { defaultSpec, loadSpec, slotCornerRadius, slotOpeningArea, validateSpec, type SlotGridMesh } from '../spec.ts';
import { defaultMesh } from '../params.ts';
import type { ProcessProfile } from '../profile.ts';
import profileJson from '../../config/process-profile.json';

const profile = profileJson as unknown as ProcessProfile;
const slot = (shape: 'capsule' | 'rounded', cornerRadius = 100, length = 2000, width = 1000): SlotGridMesh => ({ type: 'slot', length, width, shape, cornerRadius });
const opt = { meshRadius: 1289.5, clipRadius: 1299.5, prefix: 'T' };
const area = (polys: { pts: readonly (readonly [number, number])[] }[]) => polys.reduce((s, b) => s + Math.abs(signedArea(b.pts as [number, number][])), 0);

describe('slot grid opening shape', () => {
  it('defaults to a capsule (commercial 2 x 1 mm slots are oval)', () => {
    expect(defaultMesh('slot')).toMatchObject({ type: 'slot', length: 2000, width: 1000, shape: 'capsule' });
    expect(slotCornerRadius(slot('capsule'))).toBe(500);
  });

  it.each([
    ['capsule', slot('capsule')],
    ['rounded, r = 100', slot('rounded', 100)],
    ['rounded, r = 0 (sharp)', slot('rounded', 0)],
  ] as const)('%s: opening area, and gold pieces fill the clip disc minus the opening', (_n, m) => {
    const b = buildSlotGrid(m, opt);
    const exact = slotOpeningArea(m);
    expect(Math.abs(b.openArea - exact) / exact).toBeLessThan(1e-4);
    const disc = Math.PI * opt.clipRadius ** 2;
    const gold = area(b.boundaries.filter((x) => x.layer === 'mesh'));
    // Ring pieces do not overlap (sharp rectangle: four clipped pieces, also disjoint).
    expect(Math.abs(gold + b.openArea - disc) / disc).toBeLessThan(2e-4);
    for (const x of b.boundaries) expect(signedArea(x.pts as [number, number][])).toBeGreaterThan(0);
  });

  it('the capsule outline has straight sides and semicircular ends', () => {
    const w = buildSlotGrid(slot('capsule'), opt).windowPoly;
    for (const [x, y] of w) {
      if (Math.abs(x) <= 500) expect(Math.abs(Math.abs(y) - 500)).toBeLessThan(1e-6);
      else expect(Math.abs(Math.hypot(Math.abs(x) - 500, y) - 500)).toBeLessThan(1e-6);
    }
    expect(Math.max(...w.map(([x, y]) => Math.hypot(x, y)))).toBeCloseTo(1000, 3);
  });

  it('a bare film opening is the same shape grown by the offset', () => {
    const b = buildSlotGrid(slot('capsule'), { ...opt, openingOffset: 5 });
    const holes = b.boundaries.filter((x) => x.layer === 'holes');
    expect(holes).toHaveLength(1);
    const exact = 2010 * 1010 - (4 - Math.PI) * 505 ** 2;
    expect(Math.abs(area(holes) - exact) / exact).toBeLessThan(1e-4);
    expect(Math.abs(signedArea(roundedRectPolygon(1000, 500, 0)))).toBe(2000 * 1000);
  });

  it('validates the corner radius only for the rounded shape (0 to half the width)', () => {
    const s = defaultSpec();
    s.designs[0].grid.mesh = slot('rounded', 600);
    expect(validateSpec(s, profile).map((i) => i.path)).toEqual(['designs.0.grid.mesh.cornerRadius']);
    s.designs[0].grid.mesh = slot('rounded', -1);
    expect(validateSpec(s, profile).map((i) => i.path)).toEqual(['designs.0.grid.mesh.cornerRadius']);
    s.designs[0].grid.mesh = slot('capsule', 600);
    expect(validateSpec(s, profile)).toEqual([]);
    s.designs[0].grid.mesh = { ...slot('capsule'), shape: 'oval' as 'capsule' };
    expect(validateSpec(s, profile).map((i) => i.path)).toEqual(['designs.0.grid.mesh.shape']);
  });

  it('specs saved before the slot shape existed load as capsules', () => {
    const old = JSON.parse(JSON.stringify(defaultSpec()));
    old.designs[0].grid.mesh = { type: 'slot', length: 2000, width: 600 };
    const m = loadSpec(old).designs[0].grid.mesh;
    expect(m).toMatchObject({ type: 'slot', length: 2000, width: 600, shape: 'capsule' });
    expect(validateSpec(loadSpec(old), profile)).toEqual([]);
  });
});
