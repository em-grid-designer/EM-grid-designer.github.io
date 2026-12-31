import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultSpec } from '../engine/index.ts';
import { experienceIssues, experienceSpec, paragraphs, presentValues, showFilter } from '../designer/experiences.ts';
import { EXPERIENCES, type Experience } from './experiences.ts';
import { FORM_URL, FORM_URL_PLACEHOLDER, formReady } from './experiences-config.ts';

const inPublic = (p: string) => existsSync(new URL(`../../public/${p}`, import.meta.url));

describe('user experiences', () => {
  it('every entry is valid and every attached spec loads', () => {
    for (const e of EXPERIENCES) expect(experienceIssues(e, EXPERIENCES, inPublic), e.id).toEqual([]);
  });

  it('the form link is set (an https URL, not the placeholder)', () => {
    expect(new URL(FORM_URL).protocol).toBe('https:');
    expect(formReady()).toBe(true);
    expect(formReady(FORM_URL_PLACEHOLDER)).toBe(false);
    expect(formReady('https://forms.example.com/real')).toBe(true);
  });

  // The list starts empty, so the checks themselves are tested on samples
  // that never appear on the site.
  const minimal = (over: Partial<Experience> = {}): Experience => ({
    id: 'sample-lab',
    title: 'Sample',
    date: '2027-01-15',
    text: 'We designed a hexagonal grid.\n\nWe plan to grow neurons on it.',
    consent: true,
    ...over,
  });
  const sample = (over: Partial<Experience> = {}): Experience =>
    minimal({
      gridType: 'square',
      filmType: 'round',
      route: 'maskless',
      images: [{ src: 'https://example.org/a.jpg', alt: 'A grid', credit: 'Someone', licence: 'CC BY 4.0' }],
      spec: defaultSpec(),
      ...over,
    });

  it('accepts an entry with only the required fields (title, date, text, consent)', () => {
    const e = minimal();
    expect(experienceIssues(e, [e], () => false)).toEqual([]);
    expect(experienceSpec(e)).toBeNull();
    expect(paragraphs(e.text)).toEqual(['We designed a hexagonal grid.', 'We plan to grow neurons on it.']);
  });

  it('accepts a complete sample entry with a spec', () => {
    const e = sample();
    expect(experienceIssues(e, [e], () => false)).toEqual([]);
    const s = experienceSpec(e);
    expect(s && 'spec' in s && s.spec.designs[0].grid.mesh.type).toBe('square');
  });

  it('rejects bad entries', () => {
    const bad = (over: Partial<Experience>) => {
      const e = sample(over);
      return experienceIssues(e, [e], () => false).join(' | ');
    };
    expect(bad({ id: 'Bad Id' })).toMatch(/^id:/);
    expect(bad({ date: '2027-02-30' })).toMatch(/date/);
    expect(bad({ text: ' ' })).toMatch(/text/);
    expect(bad({ title: '' })).toMatch(/title/);
    expect(bad({ text: 'Questions to j.doe@lab.org please.' })).toMatch(/email/);
    expect(bad({ institution: 'Lab X (x@y.edu)' })).toMatch(/email/);
    expect(bad({ filmType: 'holey' as never })).toMatch(/filmType/);
    expect(bad({ name: '' })).toMatch(/name/);
    expect(bad({ gridType: 'folding' as never })).toMatch(/gridType/);
    expect(bad({ route: 'ebeam' as never })).toMatch(/route/);
    expect(bad({ consent: false as never })).toMatch(/consent/);
    expect(bad({ images: [{ src: 'http://x.org/a.jpg', alt: 'a', credit: 'b', licence: 'c' }] })).toMatch(/https/);
    expect(bad({ images: [{ src: 'experiences/missing.jpg', alt: 'a', credit: 'b', licence: '' }] })).toMatch(/licence.*no file|no file.*licence|licence/);
    expect(bad({ images: [{ src: 'experiences/missing.jpg', alt: 'a', credit: 'b', licence: 'c' }] })).toMatch(/no file/);
    expect(bad({ spec: { nonsense: true } })).toMatch(/spec: does not load/);
    const tooThin = defaultSpec();
    (tooThin.designs[0].grid.mesh as { bar: number }).bar = 0.01;
    expect(bad({ spec: tooThin })).toMatch(/spec: designs\.0/);
    expect(bad({ gridType: 'hex' })).toMatch(/no design with grid type "hex"/);
    const twin = sample();
    expect(experienceIssues(twin, [twin, sample()], () => false).join()).toMatch(/unique/);
  });

  it('filters list only the values present and show only with two or more', () => {
    const es = [minimal({ id: 'a', gridType: 'hex', route: 'photomask' }), minimal({ id: 'b', gridType: 'hex' }), minimal({ id: 'c', gridType: 'square', route: 'photomask' })];
    expect(presentValues(es, 'gridType')).toEqual(['hex', 'square']);
    expect(presentValues(es, 'route')).toEqual(['photomask']);
    expect(presentValues(es, 'filmType')).toEqual([]);
    expect(showFilter(presentValues(es, 'gridType'))).toBe(true);
    expect(showFilter(presentValues(es, 'route'))).toBe(false);
    expect(showFilter(presentValues([], 'gridType'))).toBe(false);
  });
});
