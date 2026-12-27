import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTACT_EMAIL, mailto } from './contact.ts';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|css|html|json)$/.test(n) ? [p] : [];
  });
}

describe('contact address', () => {
  it('is a plain address with a mailto link', () => {
    expect(CONTACT_EMAIL).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
    expect(mailto()).toBe(`mailto:${CONTACT_EMAIL}`);
  });

  it('is written in one place only (src/content/contact.ts)', () => {
    const hits = [...files('src'), 'index.html'].filter((f) => !f.endsWith('.test.ts') && readFileSync(f, 'utf8').includes(CONTACT_EMAIL));
    expect(hits.map((f) => f.replace(/\\/g, '/'))).toEqual(['src/content/contact.ts']);
  });
});
