import { ABOUT, FOOTER } from '../content/pages.ts';
import { CONTACT_EMAIL, mailto } from '../content/contact.ts';
import { href } from '../pages/routes.ts';

/** Small footer on every page: design ideas by email, About / Cite and the source code. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        {FOOTER.idea} <a href={mailto()}>{CONTACT_EMAIL}</a>
      </p>
      <nav aria-label="Footer">
        <a href={href('/about')}>{FOOTER.about}</a>
        <span aria-hidden="true"> · </span>
        <a href={ABOUT.github}>{FOOTER.github}</a>
      </nav>
    </footer>
  );
}
