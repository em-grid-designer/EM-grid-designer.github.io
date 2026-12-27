import { describe, expect, it } from 'vitest';
import { ABOUT } from './pages.ts';

describe('About / Cite', () => {
  it('cites the work this site builds on exactly as given, DOI as a link', () => {
    const given =
      'A. Avrahami, N. Ben Asher, R. Zalk, N. Logvina, L. Engel, "Gold Electron Microscopy Grids with Anisotropic Foil Geometry Enable On-Grid Contact Guidance", ACS Applied Materials & Interfaces 18(42), 57081–57090 (2026). https://doi.org/10.1021/acsami.6c12639';
    expect(`${ABOUT.buildsOn.reference} ${ABOUT.buildsOn.doi}`).toBe(given);
    expect(ABOUT.buildsOn.doi).toMatch(/^https:\/\/doi\.org\//);
  });
});
