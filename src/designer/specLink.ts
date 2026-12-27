// A design in a link: #/designer?spec=<base64url of the spec JSON>.
// Used by "Help me choose" (opens in a new tab) and the home page gallery.
// Reading a link works like "Load design": loadSpec, then the Designer
// shows the usual validation issues for the loaded spec.
import type { DesignSpec } from '../engine/spec.ts';
import { loadSpec } from '../engine/spec.ts';

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): string {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('the link is damaged (unexpected characters)');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Hash link that opens this design in the Designer. */
export function designerLink(spec: DesignSpec): string {
  return `#/designer?spec=${toBase64Url(JSON.stringify(spec))}`;
}

/**
 * The spec in a hash like "#/designer?spec=…": null when there is none,
 * { spec } when it loads, { error } when the link is damaged or the spec
 * cannot be loaded.
 */
export function specFromHash(hash: string): { spec: DesignSpec } | { error: string } | null {
  const q = hash.replace(/^#/, '').split('?')[1];
  if (q === undefined) return null;
  const raw = new URLSearchParams(q).get('spec');
  if (raw === null) return null;
  try {
    let text: string;
    try {
      text = fromBase64Url(raw);
    } catch (e) {
      throw new Error(e instanceof Error && e.message.startsWith('the link') ? e.message : 'the link is damaged');
    }
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('the link is damaged (not a design spec)');
    }
    return { spec: loadSpec(data) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
