/** Address of a page or public file, wherever the site is hosted. */
export const href = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
/** Reading time in minutes, never less than one. */
export const minutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 220));
