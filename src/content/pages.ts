// Texts for the Home, Help me choose, About and User experiences pages.
// The fabrication protocol is in protocol.ts.
// DRAFT content: Ben edits this file directly. Statements marked // REVIEW
// have not been checked yet. Placeholders are shown in [brackets].

export const HOME = {
  title: 'Design your own EM grids',
  // REVIEW
  intro:
    'Design a custom electron-microscopy grid in your browser and download a fabrication-ready GDSII (.gds) file for photolithography (photomask or maskless). Everything runs locally: no account, no upload.',
  designer: {
    title: 'I know what I want',
    text: 'Go straight to the designer: pick a grid and a film, set the parameters, check the preview and download the GDSII (.gds) file.',
    button: 'Open the designer',
  },
  help: {
    title: 'Help me choose',
    text: 'Answer a few questions about your experiment and get two or three suggested designs, with reasons.',
    button: 'Help me choose',
  },
  galleryTitle: 'Or start from an example',
};

export const HELP = {
  title: 'Help me choose',
  // REVIEW
  intro: 'Answer what you know; the suggestions update as you go.',
  status: 'Draft rules, not yet reviewed by an expert. Check the suggestions before you fabricate.',
  resultsTitle: 'Suggested designs',
  openButton: 'Open in designer',
};

export const ABOUT = {
  title: 'About and citation',
  // REVIEW
  text: 'EM Grid Designer accompanies a technical paper on lowering the barrier to custom EM grid fabrication. It grew out of master’s thesis work on fabricated EM grids.',
  paper: '[Paper title, authors, journal, year]',
  doi: '[DOI]',
  github: 'https://github.com/em-grid-designer/em-grid-designer.github.io',
  citeAs: '[How to cite: full reference once the paper is published]',
  buildsOnTitle: 'Builds on',
  // Exactly as given by the author: do not change or complete. The DOI is shown as a link.
  buildsOn: {
    reference:
      'A. Avrahami, N. Ben Asher, R. Zalk, N. Logvina, L. Engel, "Gold Electron Microscopy Grids with Anisotropic Foil Geometry Enable On-Grid Contact Guidance", ACS Applied Materials & Interfaces 18(42), 57081–57090 (2026).',
    doi: 'https://doi.org/10.1021/acsami.6c12639',
  },
  authorTitle: 'About the author',
  author: 'Ben Lagemi',
  affiliation: 'Engel lab, Bio-Microsystems Lab, Technion – Israel Institute of Technology',
  contactLabel: 'Contact',
};

// Footer on every page; the address comes from contact.ts.
export const FOOTER = {
  idea: 'Have an idea for a grid design the site can’t make yet? Email',
  about: 'About / Cite',
  github: 'GitHub',
};

// REVIEW: all texts of the "User experiences" page.
export const EXPERIENCES_PAGE = {
  title: 'User experiences',
  intro: 'Share what you designed and how you plan to use it. Plans, first results and full experiments are all welcome.',
  moderation: 'Reviewed before it appears here.',
  info: [
    'Describe your grid in your own words: what you designed, what you plan to do with it, and, if you have them, results, problems and images.',
    'Images are welcome if you made them and choose a licence (for example CC BY 4.0); they are shown with your credit. You can also send the design spec (.json) from the Designer, so others can open your design.',
    'The form is run outside this site; the site itself stores nothing. Every submission is read before it is published. Your name and institution appear only if you agree; your email is only for questions about your entry and is never shown.',
  ],
  share: 'Share your experience',
  shareSoon: 'Form coming soon',
  stepsTitle: 'How it works',
  steps: [
    { title: 'Describe your design', text: 'About 2 minutes.' },
    { title: 'We review it', text: 'Every entry is read first.' },
    { title: 'It appears here', text: 'With your name only if you want.' },
  ],
  emptyTitle: 'Be the first to share',
  emptyText: 'Designed a grid here? Tell others what you made and what you plan to try, so the next lab can build on it.',
  filters: { grid: 'Grid type', film: 'Film', route: 'Fabrication', all: 'All' },
  routes: { photomask: 'Photomask (mask aligner)', maskless: 'Maskless (direct write)' },
  open: 'Open this design',
  downloadSpec: 'Design spec (.json)',
  specError: 'The attached design could not be loaded.',
  noMatch: 'No experiences match these filters.',
};
