import type { CSSProperties } from 'react';
import { ABOUT, HOME } from '../content/pages.ts';
import { GALLERY } from '../content/home-gallery.ts';
import { designerLink } from '../designer/specLink.ts';
import { BG_GRID_FILE, BG_ZOOM_FILE, thumbFile } from '../designer/homeArtPaths.ts';
import { href } from './routes.ts';
import { CONTACT_EMAIL, mailto } from '../content/contact.ts';

const BASE = import.meta.env.BASE_URL;

export function HomePage() {
  return (
    <div className="home">
      {/* Faint grid drawn by the engine (public/home/, CSS masks coloured per theme). */}
      <div className="home-art" aria-hidden="true" style={{ '--art-grid': `url(${BASE}${BG_GRID_FILE})`, '--art-zoom': `url(${BASE}${BG_ZOOM_FILE})` } as CSSProperties}>
        <div className="home-art-grid" />
        <div className="home-art-zoom" />
      </div>
      <div className="page-narrow home-content">
        <h1>{HOME.title}</h1>
        <p className="lead">{HOME.intro}</p>
        <div className="entry-cards">
          <a className="entry-card" href={href('/designer')}>
            <span className="entry-title">{HOME.designer.title}</span>
            <span>{HOME.designer.text}</span>
            <span className="entry-button">{HOME.designer.button} →</span>
          </a>
          <a className="entry-card" href={href('/help')}>
            <span className="entry-title">{HOME.help.title}</span>
            <span>{HOME.help.text}</span>
            <span className="entry-button">{HOME.help.button} →</span>
          </a>
        </div>
        <section className="gallery" aria-labelledby="gallery-title">
          <h2 id="gallery-title">{HOME.galleryTitle}</h2>
          <ul className="gallery-list">
            {GALLERY.map((g) => (
              <li key={g.id}>
                <a className="gallery-card" href={designerLink(g.spec)}>
                  <span className="gallery-thumb">
                    <img className="theme-light-only" src={BASE + thumbFile(g.id, 'light')} alt="" width={200} height={200} loading="lazy" decoding="async" />
                    <img className="theme-dark-only" src={BASE + thumbFile(g.id, 'dark')} alt="" width={200} height={200} loading="lazy" decoding="async" />
                  </span>
                  <span className="gallery-caption">{g.caption}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="page-narrow">
      <h1>{ABOUT.title}</h1>
      <p>{ABOUT.text}</p>
      <dl className="stats">
        <dt>Paper</dt>
        <dd>{ABOUT.paper}</dd>
        <dt>DOI</dt>
        <dd>{ABOUT.doi}</dd>
        <dt>Source code</dt>
        <dd>
          <a href={ABOUT.github}>{ABOUT.github.replace('https://', '')}</a>
        </dd>
        <dt>How to cite</dt>
        <dd>{ABOUT.citeAs}</dd>
      </dl>
      <section className="about-section" aria-labelledby="about-builds-on">
        <h2 id="about-builds-on">{ABOUT.buildsOnTitle}</h2>
        <p className="citation">
          {ABOUT.buildsOn.reference} <a href={ABOUT.buildsOn.doi}>{ABOUT.buildsOn.doi}</a>
        </p>
      </section>
      <section className="about-section" aria-labelledby="about-author">
        <h2 id="about-author">{ABOUT.authorTitle}</h2>
        <p>
          {ABOUT.author}
          <br />
          {ABOUT.affiliation}
        </p>
        <p>
          {ABOUT.contactLabel}: <a href={mailto()}>{CONTACT_EMAIL}</a>
        </p>
      </section>
    </div>
  );
}
