// Approved user experiences, shown on the "User experiences" page.
// How to add one: see "How to add an experience" in CLAUDE.md.
// src/content/experiences.test.ts checks every entry (fields, consent,
// images, and that an attached design spec loads in the Designer).
import type { FilmType, MeshType } from '../engine/index.ts';

export type FabricationRoute = 'photomask' | 'maskless';

export interface ExperienceImage {
  /** A file in public/experiences/ (e.g. "experiences/lab-x-tomo.jpg") or an https link. */
  src: string;
  /** What the image shows (for screen readers). */
  alt: string;
  /** Who made the image, e.g. "J. Doe, Lab X". */
  credit: string;
  /** Licence the author gave, e.g. "CC BY 4.0". */
  licence: string;
}

export interface Experience {
  /** Unique, lowercase with dashes; also names the image and spec files. Not shown. */
  id: string;
  title: string;
  /** Date of the submission, YYYY-MM-DD. */
  date: string;
  /** The submitter's description (the form's free text). Blank lines start a new paragraph. */
  text: string;
  /** The submitter agreed to publication (form consent box). Must be true. */
  consent: true;
  // Optional: each is shown only if present.
  /** Only if the submitter agreed to be named. Never copy the email address. */
  name?: string;
  institution?: string;
  gridType?: MeshType;
  filmType?: FilmType;
  route?: FabricationRoute;
  images?: ExperienceImage[];
  /** The design spec (.json from the Designer), imported from ./experiences/<id>.json. */
  spec?: unknown;
}

// Newest first. Smallest entry:
//
//   {
//     id: 'lab-x-hex',
//     title: 'Hexagonal grid for neurons',
//     date: '2027-03-01',
//     text: 'We designed ... and plan to ...\n\nFirst results: ...',
//     consent: true,
//   },
//
// With optional fields (only what the submitter sent):
//
//   import labXSpec from './experiences/lab-x-r12.json';
//   {
//     id: 'lab-x-r12', title: '...', date: '2027-03-01', text: '...', consent: true,
//     name: 'J. Doe', institution: 'Lab X, Some University',
//     gridType: 'bars', filmType: 'round', route: 'maskless',
//     images: [{ src: 'experiences/lab-x-r12-1.jpg', alt: '...', credit: 'J. Doe, Lab X', licence: 'CC BY 4.0' }],
//     spec: labXSpec,
//   },
export const EXPERIENCES: Experience[] = [];
