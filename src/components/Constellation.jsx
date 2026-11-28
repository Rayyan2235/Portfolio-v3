import { useEffect, useRef, useState } from 'react';
import { usePrefs } from '../prefs.jsx';
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '../data.js';

// The contact links as a constellation, after the closing sky of alicechen.art, where four stars of her initials
// are the links. Hers is drawn in three.js; this is one small SVG and four plain links, so it costs nothing to
// run: no canvas, no frame loop. The lines join the stars into R and S once, when the section scrolls into view.
// It takes the colour of the section's text, so it is ink on a day sky and starlight at night.
const W = 640, H = 260;
const R_BOWL = [[150, 225], [150, 45], [232, 52], [258, 96], [224, 136], [152, 132]];
const R_LEG = [[224, 136], [272, 225]];
const S_CURVE = [[492, 66], [436, 42], [372, 62], [366, 110], [426, 134], [484, 160], [482, 206], [418, 230], [352, 208]];
const path = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const LINES = [R_BOWL, R_LEG, S_CURVE];
const LINKS = [
  { name: 'GitHub', href: GITHUB, at: R_BOWL[1], side: 'l' },
  { name: 'LinkedIn', href: LINKEDIN, at: R_BOWL[0], side: 'l' },
  { name: 'Resume', href: RESUME, at: S_CURVE[0], side: 'r' },
  { name: 'Email', href: `mailto:${EMAIL}`, at: S_CURVE[6], side: 'r' }
];
const taken = new Set(LINKS.map(l => l.at.join()));
const SMALL = [...R_BOWL, R_LEG[1], ...S_CURVE].filter(p => !taken.has(p.join()));

export default function Constellation() {
  const { motionOn } = usePrefs();
  const ref = useRef(null);
  const [on, setOn] = useState(!motionOn);
  useEffect(() => {
    if (!motionOn) { setOn(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [motionOn]);
  return (
    <nav className={`cons${on ? ' on' : ''}`} ref={ref} aria-label="Find me">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {LINES.map((pts, i) => <path key={i} className="cons-line" d={path(pts)} pathLength="1" style={{ '--d': `${i * 0.5}s` }} />)}
        {SMALL.map(([x, y], i) => <circle key={i} className="cons-pt" cx={x} cy={y} r="2.6" style={{ '--d': `${0.3 + i * 0.09}s` }} />)}
      </svg>
      <ul>
        {LINKS.map((l, i) => (
          <li key={l.name}>
            <a className={`cons-star ${l.side}`} href={l.href} style={{ left: `${l.at[0] / W * 100}%`, top: `${l.at[1] / H * 100}%`, '--d': `${0.2 + i * 0.25}s` }}
              {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
              <span className="cons-dot" aria-hidden="true" />
              <span className="cons-name">{l.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
