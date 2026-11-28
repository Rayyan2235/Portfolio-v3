// Two pieces of sky taken from alicechen.art and flattened. Her site is one three.js world: you fall through low
// poly clouds at the start and stand under an aurora at the end. Here both are drawn flat, as SVG and CSS, and only
// ever move by transform and opacity, so the compositor carries them and no frame loop runs.

// Folded paper clouds: each one is a strip of triangles under a bumpy top edge, lit on the upper row and shaded on
// the lower, like her faceted clouds seen side on. Colours come from --c1..--c4, set per sky on the section.
function facets(seed, n) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const top = [], mid = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = t * 100, dome = Math.pow(Math.sin(Math.PI * t), 0.62);
    top.push([x + (r() - 0.5) * 7, 60 - dome * (30 + r() * 26)]);
    mid.push([x + (r() - 0.5) * 6, 60 - dome * (6 + r() * 10)]);
    bot.push([x + (r() - 0.5) * 4, 62 + dome * (4 + r() * 9)]);
  }
  top[0] = mid[0] = bot[0] = [0, 61]; top[n] = mid[n] = bot[n] = [100, 61];
  const tris = [], p = a => a.map(v => v.map(c => c.toFixed(1)).join(',')).join(' ');
  for (let i = 0; i < n; i++) {
    tris.push([p([top[i], top[i + 1], mid[i]]), r() > 0.45 ? 1 : 2], [p([top[i + 1], mid[i + 1], mid[i]]), r() > 0.6 ? 1 : 2]);
    tris.push([p([mid[i], mid[i + 1], bot[i]]), r() > 0.5 ? 3 : 4], [p([mid[i + 1], bot[i + 1], bot[i]]), r() > 0.4 ? 4 : 3]);
  }
  return tris;
}
const CLOUDS = [{ seed: 11, n: 9, cls: 'k0' }, { seed: 29, n: 8, cls: 'k1' }, { seed: 53, n: 7, cls: 'k2' }, { seed: 71, n: 6, cls: 'k3' }].map(c => ({ ...c, tris: facets(c.seed, c.n) }));

export function PaperClouds() {
  return (
    <div className="pcl" aria-hidden="true">
      {CLOUDS.map(c => (
        <svg key={c.cls} className={`pcl-c ${c.cls}`} viewBox="0 0 100 80" preserveAspectRatio="none">
          {c.tris.map(([pts, f], i) => <polygon key={i} className={`f${f}`} points={pts} />)}
        </svg>
      ))}
    </div>
  );
}

// Aurora for the night sky: three curtains of soft green light. Each is a vertical fade cut into rays by a mask on
// the curtain itself, so sliding it sideways never repaints.
export function Aurora() {
  return <div className="aur" aria-hidden="true"><i className="a0" /><i className="a1" /><i className="a2" /></div>;
}
