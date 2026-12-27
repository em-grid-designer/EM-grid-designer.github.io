// File names of the home page art in public/ (kept apart from homeArt.ts,
// so the home page does not pull the engine build into the main bundle).
export const thumbFile = (id: string, theme: 'light' | 'dark') => `home/${id}-${theme}.svg`;
export const BG_GRID_FILE = 'home/bg-grid.svg';
export const BG_ZOOM_FILE = 'home/bg-zoom.svg';
