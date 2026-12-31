// User experiences: submissions go through an external form, never the site.

/** Placeholder; while FORM_URL equals it, the share button shows "Form coming soon". */
export const FORM_URL_PLACEHOLDER = 'https://forms.example.org/em-grid-designer-experiences';

/** The submission form (free-text description, optional name / institution / email, consent). */
export const FORM_URL: string = 'https://forms.gle/zEu81ok1XhYxGdE36';

/** True once the real form link is in. */
export function formReady(url: string = FORM_URL): boolean {
  return url !== FORM_URL_PLACEHOLDER;
}
