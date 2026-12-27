import { afterEach, describe, expect, it } from 'vitest';
import { designerLink, specFromHash } from './specLink.ts';
import { defaultSpec, validateSpec } from '../engine/spec.ts';
import { PROFILE } from '../config/profile.ts';
import { CANDIDATES } from '../content/recommendations.ts';
import { QUESTIONS } from '../content/questionnaire.ts';
import { ANSWERS_KEY, loadAnswers, saveAnswers, specFor } from './recommend.ts';

describe('design in a link', () => {
  it('round-trips every suggested design (non-ASCII names too)', () => {
    for (const c of CANDIDATES) {
      const spec = specFor(c);
      spec.name = 'Grid µ – “test” 2/1';
      const link = designerLink(spec);
      expect(link).toMatch(/^#\/designer\?spec=[A-Za-z0-9_-]+$/);
      const got = specFromHash(link);
      expect(got && 'spec' in got ? got.spec : got).toEqual(spec);
    }
  });

  it('no spec in the hash gives null', () => {
    expect(specFromHash('#/designer')).toBeNull();
    expect(specFromHash('#/protocol?route=maskless')).toBeNull();
  });

  it('damaged links and non-specs give an error, not a crash', () => {
    const good = designerLink(defaultSpec());
    for (const h of ['#/designer?spec=%%%', '#/designer?spec=' + good.slice(-40), '#/designer?spec=' + btoa('[1,2]'), '#/designer?spec=' + btoa('not json')]) {
      const r = specFromHash(h);
      expect(r && 'error' in r, h).toBe(true);
    }
  });

  it('an out-of-range spec loads and shows the usual validation issues', () => {
    const spec = defaultSpec();
    spec.wafer.pitch = 1;
    const r = specFromHash(designerLink(spec));
    expect(r && 'spec' in r).toBe(true);
    if (r && 'spec' in r) expect(validateSpec(r.spec, PROFILE).length).toBeGreaterThan(0);
  });
});

describe('questionnaire answers in sessionStorage', () => {
  const g = globalThis as { sessionStorage?: Storage };
  afterEach(() => delete g.sessionStorage);
  const fake = () => {
    const m = new Map<string, string>();
    g.sessionStorage = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    } as Storage;
    return m;
  };
  const q0 = QUESTIONS[0];

  it('saves and loads; empty answers remove the key', () => {
    const m = fake();
    saveAnswers({ [q0.id]: q0.options[0].id });
    expect(loadAnswers()).toEqual({ [q0.id]: q0.options[0].id });
    saveAnswers({});
    expect(m.has(ANSWERS_KEY)).toBe(false);
  });

  it('drops unknown questions, unknown options and bad data', () => {
    const m = fake();
    m.set(ANSWERS_KEY, JSON.stringify({ [q0.id]: 'no-such-option', nope: 'x' }));
    expect(loadAnswers()).toEqual({});
    for (const v of ['not json', '42', 'null']) {
      m.set(ANSWERS_KEY, v);
      expect(loadAnswers()).toEqual({});
    }
  });

  it('works without storage (blocked or missing)', () => {
    expect(loadAnswers()).toEqual({});
    expect(() => saveAnswers({ a: 'b' })).not.toThrow();
    g.sessionStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(loadAnswers()).toEqual({});
    expect(() => saveAnswers({ a: 'b' })).not.toThrow();
  });
});
