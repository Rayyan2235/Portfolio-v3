import { useEffect, useRef, useState } from 'react';
import { usePrefs } from '../prefs.jsx';
import { EMAIL, GITHUB, LINKEDIN, RESUME, facts } from '../data.js';

// The contact links as a star chart, after the closing sky of alicechen.art, where four stars of her initials are
// the links. Hers is drawn in three.js; this is a framed panel of night with one SVG and four plain links, so it
// costs nothing to run: no canvas, no frame loop. The lines join the stars into R and S once, when the panel
// scrolls into view; after that only the four link stars twinkle (transform and opacity), and only while on screen.
const W = 720, H = 300;
const R_BOWL = [[215, 245], [215, 62], [270, 58], [320, 82], [328, 122], [296, 152], [258, 155], [217, 157]];
const R_LEG = [[258, 155], [340, 245]];
const S_CURVE = [[518, 84], [488, 62], [446, 58], [410, 80], [404, 118], [432, 146], [486, 160], [514, 190], [508, 226], [470, 246], [428, 246], [398, 224]];
const path = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const LINES = [R_BOWL, R_LEG, S_CURVE];
const LINKS = [
  { name: 'GitHub', href: GITHUB, at: R_BOWL[1], side: 'l' },
  { name: 'LinkedIn', href: LINKEDIN, at: R_BOWL[0], side: 'l' },
  { name: 'Resume', href: RESUME, at: S_CURVE[0], side: 'r' },
  { name: 'Email', href: `mailto:${EMAIL}`, at: S_CURVE[8], side: 'r' }
];
// gold stars: one per fun fact in data.js, on points of the letters the links do not use, spread across R and S
const FACT_AT = [R_BOWL[3], S_CURVE[6], R_LEG[1], S_CURVE[3], S_CURVE[11], R_BOWL[5]];
const FACTS = facts.slice(0, FACT_AT.length).map((text, i) => ({ text, at: FACT_AT[i] }));
const taken = new Set([...LINKS, ...FACTS].map(l => l.at.join()));
const SMALL = [...R_BOWL, R_LEG[1], ...S_CURVE].filter(p => !taken.has(p.join()));

// a fixed scatter of faint background stars, kept clear of nothing in particular: they sit under the lines
const FIELD = (() => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 64 }, () => ({ x: +(r() * W).toFixed(1), y: +(r() * H).toFixed(1), r: +(0.5 + r() * 1.1).toFixed(2), o: +(0.18 + r() * 0.5).toFixed(2) }));
})();
// four pointed sparkle, 20 units across, centred on 0,0
const SPARK = 'M0 -10 C1.4 -2.4 2.4 -1.4 10 0 C2.4 1.4 1.4 2.4 0 10 C-1.4 2.4 -2.4 1.4 -10 0 C-2.4 -1.4 -1.4 -2.4 0 -10Z';

export default function Constellation() {
  const { motionOn } = usePrefs();
  const ref = useRef(null);
  const [on, setOn] = useState(!motionOn), [vis, setVis] = useState(false);
  const [fact, setFact] = useState(-1);
  useEffect(() => {
    if (!motionOn) { setOn(true); setVis(false); return undefined; }
    const io = new IntersectionObserver(([e]) => { setVis(e.isIntersecting); if (e.intersectionRatio >= 0.35) setOn(true); }, { threshold: [0, 0.35] });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [motionOn]);
  return (
    <div className="cons-wrap">
    <nav className={`cons${on ? ' on' : ''}${vis ? ' vis' : ''}`} ref={ref} aria-label="Find me">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <g className="cons-field">{FIELD.map((f, i) => <circle key={i} cx={f.x} cy={f.y} r={f.r} opacity={f.o} />)}</g>
        {/* chart furniture: two faint rings and an hour line, like an old star atlas */}
        <g className="cons-chart">
          <ellipse cx="360" cy="150" rx="318" ry="128" />
          <ellipse cx="360" cy="150" rx="196" ry="208" />
          <path d="M24 150 H696" />
        </g>
        {LINES.map((pts, i) => <path key={i} className="cons-line" d={path(pts)} pathLength="1" style={{ '--d': `${0.15 + i * 0.5}s` }} />)}
        {SMALL.map(([x, y], i) => <circle key={i} className="cons-pt" cx={x} cy={y} r={i % 3 ? 2.1 : 2.9} style={{ '--d': `${0.3 + i * 0.07}s` }} />)}
      </svg>
      <span className="cons-cap tl" aria-hidden="true">Constellation R · S</span>
      <span className="cons-cap br" aria-hidden="true">{FACTS.length ? 'Gold stars hold a fun fact' : 'Four stars are links'}</span>
      <ul>
        {LINKS.map((l, i) => (
          <li key={l.name}>
            <a className={`cons-star ${l.side}`} href={l.href} style={{ left: `${l.at[0] / W * 100}%`, top: `${l.at[1] / H * 100}%`, '--d': `${0.5 + i * 0.3}s`, '--tw': `${-i * 1.3}s` }}
              {...(/^http|\.pdf$/.test(l.href) ? { target: '_blank', rel: 'noreferrer' } : {})}>
              <span className="cons-halo" aria-hidden="true" />
              <svg className="cons-spark" viewBox="-12 -12 24 24" aria-hidden="true"><path d={SPARK} /></svg>
              <span className="cons-name">{l.name}<i aria-hidden="true">↗</i></span>
            </a>
          </li>
        ))}
      </ul>
      {FACTS.map((f, i) => (
        <button key={i} type="button" className={`cons-fact${fact === i ? ' sel' : ''}`} aria-label={`Fun fact ${i + 1}`} aria-pressed={fact === i}
          style={{ left: `${f.at[0] / W * 100}%`, top: `${f.at[1] / H * 100}%`, '--d': `${1.6 + i * 0.25}s`, '--tw': `${-0.7 - i * 1.1}s` }}
          onClick={() => setFact(i)} onFocus={() => setFact(i)} onPointerEnter={e => { if (e.pointerType === 'mouse') setFact(i); }}>
          <span className="cons-halo" aria-hidden="true" />
          <svg className="cons-spark" viewBox="-12 -12 24 24" aria-hidden="true"><path d={SPARK} /></svg>
        </button>
      ))}
    </nav>
    {FACTS.length > 0 && (
      <p className="cons-out" aria-live="polite">
        <svg viewBox="-12 -12 24 24" aria-hidden="true"><path d={SPARK} /></svg>
        <span key={fact}>{fact >= 0 ? FACTS[fact].text : 'Pick a gold star for a fun fact.'}</span>
      </p>
    )}
    </div>
  );
}
