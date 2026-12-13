// Project demo videos. Drop a file named after a project into src/assets/demos (see the README there) and it is
// picked up here: the card plays it on hover and the Details drawer shows it with controls. An image with the same
// name is the still frame before play.
const VIDS = import.meta.glob('./assets/demos/*.{mp4,webm}', { eager: true, import: 'default' });
const PICS = import.meta.glob('./assets/demos/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' });
const slug = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const index = files => Object.fromEntries(Object.entries(files).map(([path, url]) => [slug(path.split('/').pop().replace(/\.[^.]+$/, '')), url]));
const V = index(VIDS), P = index(PICS);
export const demo = name => ({ video: V[slug(name)], poster: P[slug(name)] });
