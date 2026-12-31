import { useMemo, useState } from 'react';
import type { DesignSpec } from '../engine/index.ts';
import { EXPERIENCES, type Experience } from '../content/experiences.ts';
import { FORM_URL, formReady } from '../content/experiences-config.ts';
import { EXPERIENCES_PAGE as T } from '../content/pages.ts';
import { InfoPopover } from '../components/InfoPopover.tsx';
import { experienceSpec, filmTypeName, gridTypeName, imageUrl, paragraphs, presentValues, showFilter } from '../designer/experiences.ts';
import { downloadBytes } from '../designer/download.ts';

function ShareButton() {
  if (!formReady()) {
    return (
      <button type="button" className="primary" disabled>
        {T.shareSoon}
      </button>
    );
  }
  return (
    <a className="primary button-link" href={FORM_URL} target="_blank" rel="noopener noreferrer">
      {T.share} <span className="visually-hidden">(opens a form in a new tab)</span>
    </a>
  );
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
}

function ExperienceCard({ e, onOpen }: { e: Experience; onOpen: (spec: DesignSpec) => void }) {
  const loaded = useMemo(() => experienceSpec(e), [e]);
  const who = [e.name, e.institution].filter(Boolean).join(', ');
  // Only the fields the submitter gave.
  const tags = [e.gridType && gridTypeName(e.gridType), e.filmType && filmTypeName(e.filmType), e.route && T.routes[e.route]].filter(Boolean) as string[];
  const images = e.images ?? [];
  return (
    <article className="panel experience" aria-labelledby={`exp-${e.id}`}>
      <h2 id={`exp-${e.id}`}>{e.title}</h2>
      <p className="experience-meta">
        <time dateTime={e.date}>{formatDate(e.date)}</time>
        {who && <> · {who}</>}
      </p>
      {tags.length > 0 && (
        <ul className="experience-tags" aria-label="Design">
          {tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
      <div className="experience-text">
        {paragraphs(e.text).map((p, k) => (
          <p key={k}>{p}</p>
        ))}
      </div>
      {images.length > 0 && (
        <div className="experience-images">
          {images.map((im, k) => (
            <figure key={k}>
              <a href={imageUrl(im.src)} target="_blank" rel="noopener noreferrer">
                <img src={imageUrl(im.src)} alt={im.alt} loading="lazy" />
              </a>
              <figcaption>
                {im.credit} · {im.licence}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {loaded && (
        <div className="actions">
          {'spec' in loaded ? (
            <>
              <button type="button" className="primary" onClick={() => onOpen(loaded.spec)}>
                {T.open}
              </button>
              <button
                type="button"
                className="link-button"
                onClick={() => downloadBytes(new TextEncoder().encode(JSON.stringify(e.spec, null, 2)), `${e.id}.json`, 'application/json')}
              >
                {T.downloadSpec}
              </button>
            </>
          ) : (
            <span className="issues">{T.specError}</span>
          )}
        </div>
      )}
    </article>
  );
}

/** A filter over one optional field; shown only with at least two different values. */
function Filter({ id, label, value, values, name, onChange }: { id: string; label: string; value: string; values: string[]; name: (v: string) => string; onChange: (v: string) => void }) {
  if (!showFilter(values)) return null;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(ev) => onChange(ev.target.value)}>
        <option value="">{T.filters.all}</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {name(v)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ExperiencesPage({ onOpen, entries = EXPERIENCES }: { onOpen: (spec: DesignSpec) => void; entries?: Experience[] }) {
  const [grid, setGrid] = useState('');
  const [film, setFilm] = useState('');
  const [route, setRoute] = useState('');
  const gridTypes = presentValues(entries, 'gridType');
  const filmTypes = presentValues(entries, 'filmType');
  const routes = presentValues(entries, 'route');
  const anyFilter = [gridTypes, filmTypes, routes].some(showFilter);
  const shown = entries.filter((e) => (!grid || e.gridType === grid) && (!film || e.filmType === film) && (!route || e.route === route));

  return (
    <div className="page-narrow page-experiences">
      <h1>
        {T.title} <InfoPopover title={T.title} paragraphs={T.info} />
      </h1>
      <p className="lead">{T.intro}</p>
      <div className="experience-share">
        <ShareButton />
        <span className="muted">{T.moderation}</span>
      </div>

      <section className="experience-steps" aria-labelledby="exp-steps">
        <h2 id="exp-steps" className="visually-hidden">
          {T.stepsTitle}
        </h2>
        <ol>
          {T.steps.map((s, k) => (
            <li key={s.title}>
              <span className="experience-step-number" aria-hidden="true">
                {k + 1}
              </span>
              <span>
                <strong>{s.title}</strong>
                <span className="muted">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {entries.length === 0 ? (
        <section className="panel experience-empty" aria-labelledby="exp-empty">
          <h2 id="exp-empty">{T.emptyTitle}</h2>
          <p>{T.emptyText}</p>
          <ShareButton />
        </section>
      ) : (
        <>
          {anyFilter && (
            <div className="experience-filters fields">
              <Filter id="exp-grid" label={T.filters.grid} value={grid} values={gridTypes} name={gridTypeName} onChange={setGrid} />
              <Filter id="exp-film" label={T.filters.film} value={film} values={filmTypes} name={filmTypeName} onChange={setFilm} />
              <Filter id="exp-route" label={T.filters.route} value={route} values={routes} name={(r) => T.routes[r as 'photomask' | 'maskless']} onChange={setRoute} />
            </div>
          )}
          {anyFilter && (
            <p className="results-count" role="status">
              {shown.length} of {entries.length}
            </p>
          )}
          {shown.length ? (
            <div className="experience-list">
              {shown.map((e) => (
                <ExperienceCard key={e.id} e={e} onOpen={onOpen} />
              ))}
            </div>
          ) : (
            <p className="note">{T.noMatch}</p>
          )}
        </>
      )}
    </div>
  );
}
