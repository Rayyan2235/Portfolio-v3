import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'motion/react';
import MountainSky from './MountainSky.jsx';
import { Typewriter, Counted } from './TextMotion.jsx';
import { Hanko } from './Charms.jsx';
import { Currents } from './Flow.jsx';
import { Orbit } from './Craft.jsx';
import { Koi, InkWords } from './Immerse.jsx';
import { Storm, Birds as SkyFlock } from './MountainSky.jsx';
import { usePrefs } from '../prefs.jsx';
import { resolveSky } from '../sky.js';
import { InkLand, SkyCrane } from './InkLand.jsx';
import Constellation from './Constellation.jsx';
import { PaperClouds, Aurora } from './PaperSky.jsx';
import { secret } from './Secrets.jsx';
import { featured, scraps, experience, EMAIL, GITHUB } from '../data.js';
import { demo } from '../demos.js';
import { scrollToY, useScrollHold } from '../scroll.js';

const head = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-80px' }, transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] } };

// The hero line keeps "I build" and turns over what comes next; every phrase is something on this site.
// what he builds, each with a little of the sea and the mountain in it
const HERO_PHRASES = ['AI agents that hold steady in a storm.', 'voice apps that carry across the water.', 'evals that tell the tide from the wave.', 'systems that outlast the season.'];

export function HeroText() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const t = () => { try { setTime(new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).format(new Date()) + ' local'); } catch { /* old browsers */ } };
    t(); const id = setInterval(t, 30000); return () => clearInterval(id);
  }, []);
  return (
    <>
      <p className="corner">Rayyan Syed<br />CS at Penn State, May 2027<br />University Park, {time}</p>
      <div className="ed">
        <h1 id="hero-title" aria-label="I build AI agents that hold steady in a storm."><span aria-hidden="true">I build </span><Typewriter className="rt-hero" phrases={HERO_PHRASES} /></h1>
      </div>
      <nav className="idx" aria-label="Sections">
        <a className="go" href="#work" data-go="work">See my work <span aria-hidden="true">→</span></a>
        <a className="go" href="#experience" data-go="experience">Experience <span aria-hidden="true">→</span></a>
        <a href="#contact" data-go="contact">Contact</a>
      </nav>
    </>
  );
}

// Real paintings set into the page. The silk was lifted out ahead of time (public/art/*-ink.jpg),
// so they multiply into the cream paper with no box around them.

// The crane glides across the statement as you scroll past it.
function CraneGlide() {
  const ref = useRef(null);
  const { motionOn } = usePrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['38vw', '-46vw']);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [60, -10, -70]);
  const rotate = useTransform(scrollYProgress, [0, 1], [4, -6]);
  return (
    <div ref={ref} className="crane-sky" aria-hidden="true">
      <motion.img className="crane-ink" src="/art/crane-ink.webp" alt="" style={motionOn ? { x, y, rotate } : undefined} />
    </div>
  );
}

export function Statement() {
  const ref = useRef(null);
  return (
    <section className="statement" aria-label="Summary" ref={ref}>
      <Currents />
      <Koi host={ref} />
      <CraneGlide />
      <div className="wrap">
        <InkWords parts={[{ text: 'Like water, begin where people need it most.' }, { text: 'Then wear down the stone, one drop at a time.', cls: 'soft' }]} />
      </div>
    </section>
  );
}

// The short version, straight under the hero: the latest three roles and the three featured builds, each row a
// link that glides down to its full section. Everything here is read from data.js, so it never drifts from the page.
const glide = id => e => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  scrollToY(el.getBoundingClientRect().top + scrollY, { smooth: true });
};
const splitRole = title => { const cut = title.lastIndexOf(', '); return cut > 0 ? [title.slice(0, cut), title.slice(cut + 2)] : [title, '']; };

export function Glance() {
  const cols = [
    { id: 'experience', title: 'Experience', all: `All ${experience.length} roles`,
      rows: experience.slice(0, 3).map(([when, title]) => { const [role, org] = splitRole(title); return { big: org || role, small: org ? role : '', tag: when }; }) },
    { id: 'work', title: 'Projects', all: `All ${featured.length + scraps.length} projects`,
      rows: featured.map(f => ({ big: f.name, small: f.line, tag: f.meta })) }
  ];
  return (
    <section className="glance" aria-labelledby="glance-title">
      <div className="wrap">
        <motion.div className="head" {...head}><span className="label">At a glance</span><h2 id="glance-title">The short version</h2></motion.div>
        <div className="gl-grid">
          {cols.map(c => (
            <motion.div className="gl-col" key={c.id} {...head}>
              <h3>{c.title}</h3>
              <ol>
                {c.rows.map((r, i) => (
                  <li key={r.big}>
                    <a href={`#${c.id}`} onClick={glide(c.id)}>
                      <span className="gl-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <span className="gl-main"><b>{r.big}</b>{r.small && <span>{r.small}</span>}</span>
                      <span className="gl-tag">{r.tag}</span>
                    </a>
                  </li>
                ))}
              </ol>
              <a className="gl-all" href={`#${c.id}`} onClick={glide(c.id)}>{c.all} <span aria-hidden="true">↓</span></a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Every project in one list: the featured three first, then the smaller builds, then a last card that points to
// everything else on GitHub.
const projects = [
  ...featured.map(f => ({ ...f, ...demo(f.name), featured: true, blurb: f.text.split('. ')[0] + '.' })),
  ...scraps.map(s => ({ name: s.name, ...demo(s.name), meta: s.year, text: s.text || s.result, blurb: s.result, stack: s.stack || [], spec: [], url: s.url })),
  { name: 'More on GitHub', meta: 'Everything else', blurb: 'Notebooks, experiments, coursework and whatever I am building this week.', stack: [], spec: [], url: GITHUB, more: true }
];

function Drawer({ p, i, onClose }) {
  const closeRef = useRef(null);
  useScrollHold();
  useEffect(() => { closeRef.current?.focus(); const k = e => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  return (
    <>
      <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="drawer" data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="dr-title"
        initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={{ type: 'spring', stiffness: 260, damping: 32 }}>
        <div className="top"><span className="label">{p.meta}</span>
          <button ref={closeRef} className="x" type="button" onClick={onClose} aria-label="Close case study">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
        <h3 id="dr-title">{p.name}</h3>
        {p.video && <video className="dr-vid" src={p.video} poster={p.poster} controls muted loop playsInline preload="metadata" aria-label={`${p.name} demo video`} />}
        <p className="dr-text">{p.text}</p>
        {p.spec.length > 0 && (
          <div className="spec">
            <div className="hd"><span>SPEC 0{i + 1}</span><span>REV 2026.10</span></div>
            <dl>{p.spec.map(([k, v]) => <div className="row" key={k}><dt>{k}</dt><i aria-hidden="true" /><dd>{v}</dd></div>)}</dl>
          </div>
        )}
        {p.stack.length > 0 && <div className="tags">{p.stack.map(s => <span key={s}>{s}</span>)}</div>}
        {p.url && p.url !== '#' && <a className="btn solid" href={p.url}>Read the code on GitHub</a>}
      </motion.aside>
    </>
  );
}

// Behind the deck: the sky and blossoms of Hiroshige's Evening Cherry Blossoms at Gotenyama (cropped above the
// figures), washed to the visitor's sky. Blossoms drift in fair weather; a storm only darkens the wash.
function CherryBackdrop() {
  const { motionOn, sky } = usePrefs();
  const mode = resolveSky(sky);
  return (
    <div className={`cherry cherry-${mode}`} aria-hidden="true">
      <img src="/art/story/gotenyama.jpg" alt="" draggable={false} />
      <span className="cherry-wash" />
      {motionOn && mode !== 'storm' && <div className="cherry-fall">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />)}</div>}
    </div>
  );
}

// Work as a thrown deck (reverse engineered from fancy.design's benefits cards, smaller and ours): a sticky stage
// in front of the valley painting. On desktop the row slides left as you scroll while every card drifts at its own
// speed and tilt; on phones the cards stack, each sliding up over the last while the ones beneath shrink back.
const DECK_INK = [
  ['#1b2433', '#fff3e2'], ['#8a5a6a', '#fff3e2'], ['#1d3557', '#fff3e2'], ['#b2351f', '#fff3e2'],
  ['#4f6b45', '#fff3e2'], ['#4a3550', '#fff3e2'], ['#f7b27a', '#1b2433'], ['#fff8ee', '#1b2433']
];
const DECK_MOVE = [[1.6, -6], [0.9, 5], [1.2, -4], [0.5, 3], [0.8, -3], [0.3, 2], [1, -5], [0.6, 4]];

function useIsPhone() {
  const q = '(max-width: 767px)';
  const [phone, setPhone] = useState(() => typeof matchMedia === 'function' && matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q), on = () => setPhone(m.matches);
    m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  return phone;
}

function DeckCard({ p, i, n, prog, phone, near, onOpen }) {
  // the demo: it plays while the pointer is on the card and rewinds when it leaves; the button does the same for
  // touch and keyboard. Nothing is fetched until the deck is near the screen.
  const vid = useRef(null);
  const [playing, setPlaying] = useState(false);
  const play = () => { const v = vid.current; if (v) v.play().then(() => setPlaying(true), () => {}); };
  const stop = () => { const v = vid.current; if (v) { v.pause(); v.currentTime = 0; } setPlaying(false); };
  const [bg, fg] = DECK_INK[i % DECK_INK.length];
  const [speed, angle] = DECK_MOVE[i % DECK_MOVE.length];
  // desktop: drift and tilt with the whole deck's progress
  const x = useTransform(prog, v => (phone ? '0%' : `${-v * speed * 32}%`));
  const rotate = useTransform(prog, v => (phone ? 0 : angle * v * 2));
  // phones: card i rises over its slice of the scroll; every later card pushes it back a little
  const y = useTransform(prog, v => {
    if (!phone) return '0%';
    const s = v * (n - 1) - (i - 1);
    return i === 0 ? '0%' : `${Math.max(0, Math.min(1, 1 - s)) * 110}%`;
  });
  const scale = useTransform(prog, v => (phone ? 1 - 0.06 * Math.max(0, Math.min(n - 1 - i, v * (n - 1) - i)) : 1));
  const github = p.url && p.url !== '#' && p.url.includes('github.com');
  return (
    <motion.li className={`dcard${p.more ? ' dc-more' : ''}`} style={{ x, rotate, y, scale, '--bg': bg, '--fg': fg, zIndex: i + 1 }}>
      {/* a soft light follows the pointer across the card (after React Bits' Spotlight Card) */}
      <div className="dc-inner" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`); e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`); }}
        onPointerEnter={e => { if (p.video && e.pointerType === 'mouse') play(); }} onPointerLeave={e => { if (p.video && e.pointerType === 'mouse') stop(); }}>
        <div className={`dc-shot${p.video ? ' has-vid' : ''}${playing ? ' playing' : ''}`}>
          {p.video ? <video ref={vid} src={near ? (p.poster ? p.video : `${p.video}#t=0.1`) : undefined} poster={p.poster} muted loop playsInline preload={p.poster ? 'none' : 'metadata'} aria-label={`${p.name} demo video`} />
            : p.img ? <img src={p.img} alt={`${p.name} screenshot`} loading="lazy" /> : <span className="dc-mono" aria-hidden="true">{p.more ? "+" : p.name.slice(0, 1)}</span>}
          {p.video && <button type="button" className="dc-play" onClick={() => (playing ? stop() : play())} aria-pressed={playing}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">{playing ? <path d="M1.5 1h2.5v8H1.5zM6 1h2.5v8H6z" /> : <path d="M2 .8l7 4.2-7 4.2z" />}</svg>{playing ? 'Pause' : 'Play demo'}
          </button>}
          {p.featured && <span className="dc-seal">Featured</span>}
        </div>
        <span className="dc-meta">{String(i + 1).padStart(2, '0')} · {p.meta}</span>
        <h3>{p.name}</h3>
        {p.line && <p className="dc-line">{p.line}</p>}
        <p>{p.blurb}</p>
        {p.stack.length > 0 && <span className="dc-tags">{p.stack.slice(0, 3).map(s => <span key={s}>{s}</span>)}</span>}
        <span className="dc-btns">
          {github && <a className="dc-gh" href={p.url} target="_blank" rel="noreferrer">{p.more ? 'See all my projects' : 'GitHub'} <span aria-hidden="true">↗</span></a>}
          {!p.more && <button type="button" className="dc-open" onClick={onOpen}>Details <span aria-hidden="true">→</span></button>}
        </span>
      </div>
    </motion.li>
  );
}

export function Work() {
  const [open, setOpen] = useState(-1);
  const ref = useRef(null);
  const phone = useIsPhone();
  const { motionOn } = usePrefs();
  const { scrollYProgress: prog } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // the whole row: starts with the first card right of center, ends with the last card near the middle
  const listX = useTransform(prog, v => (phone ? '0px' : `calc(${56 - 6 * v}vw - ${v * 100}%)`));
  // a function, not a [0, 0.08] range: motion hands range maps of a target's scroll to a native ViewTimeline with
  // keyframes only inside the range, and past it the browser eased the hint back in, so it never left
  const hint = useTransform(prog, v => Math.max(0, 1 - v / 0.08));
  const n = projects.length;
  const near = useInView(ref, { margin: '900px 0px', once: true });
  const demos = projects.filter(p => p.video).length;
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <motion.div className="head" {...head}><span className="label"><Hanko n="02" />Work</span><h2 id="work-title">What I have built</h2>{demos > 0 && <p className="head-sub">Hover a card to watch its demo.</p>}</motion.div>
      </div>
      {motionOn ? (
        <div className="deck" ref={ref} style={{ '--n': n }}>
          <div className="deck-stage">
            <CherryBackdrop />
            <motion.ul className="deck-list" style={{ x: listX }} aria-label={`${n} projects`}>
              {projects.map((p, i) => <DeckCard key={p.name} p={p} i={i} n={n} prog={prog} phone={phone} near={near} onOpen={() => setOpen(i)} />)}
            </motion.ul>
            <motion.span className="deck-hint" style={{ opacity: hint }}>{n - 1} projects · keep scrolling</motion.span>
          </div>
        </div>
      ) : (
        <ul className="deck-still wrap">
          {projects.map((p, i) => <DeckCard key={p.name} p={p} i={i} n={n} prog={prog} phone={false} near onOpen={() => setOpen(i)} />)}
        </ul>
      )}
      <AnimatePresence>{open >= 0 && <Drawer p={projects[open]} i={open} onClose={() => setOpen(-1)} />}</AnimatePresence>
    </section>
  );
}

// Each role is a small hanging scroll on an ink path down the mountain.
function ExpPath() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  return (
    <div className="xp" ref={ref}>
      <div className="xp-line" aria-hidden="true"><motion.i style={{ scaleY: scrollYProgress }} /></div>
      <ol className="xp-list">
        {experience.map(([when, title, body], i) => <ExpScroll key={title} i={i} when={when} title={title} body={body} />)}
      </ol>
    </div>
  );
}

function ExpScroll({ i, when, title, body }) {
  const [role, org] = splitRole(title);
  const spot = e => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <li className="xp-item">
      <motion.span className="xp-node" aria-hidden="true" initial={{ scale: 0.4, opacity: 0.4 }} whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-35% 0px' }} transition={{ type: 'spring', stiffness: 400, damping: 16 }} />
      <motion.article className="xp-card" onPointerMove={spot}
        initial={{ clipPath: 'inset(-30px -30px 100% -30px)', y: 24 }} whileInView={{ clipPath: 'inset(-30px -30px -60px -30px)', y: 0 }} whileHover={{ y: -4, rotate: -0.4 }}
        viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
        <i className="xp-rod" aria-hidden="true" />
        <div className="xp-body">
          <span className="xp-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <span className="xp-tag">{when}</span>
          {org && <p className="xp-org">{org}</p>}
          <h3>{role}</h3>
          <p className="xp-text"><Counted text={body} /></p>
        </div>
        <i className="xp-rod" aria-hidden="true" />
      </motion.article>
    </li>
  );
}

export function Experience() {
  return (
    <section className="exp" id="experience" aria-labelledby="exp-title">
      <MountainSky />
      <div className="wrap">
      <motion.div className="head" {...head}><span className="label"><Hanko n="01" />Experience</span><h2 id="exp-title">Where I have worked</h2></motion.div>
      <ExpPath />
      </div>
    </section>
  );
}

export function Contact({ toast }) {
  const ref = useRef(null);
  const { motionOn } = usePrefs();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const sunY = useTransform(scrollYProgress, [0, 1], [140, 0]);
  const sunOpacity = useTransform(scrollYProgress, [0, 1], [0.35, 1]);
  // after Dennis Snellenberg's rounded section edges: the sky arrives as a dome that flattens as it fills the screen
  const dome = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const { sky, sound } = usePrefs();
  const mode = resolveSky(sky);
  const copy = () => (navigator.clipboard ? navigator.clipboard.writeText(EMAIL) : Promise.reject()).then(() => toast('Email copied'), () => toast(EMAIL));
  return (
    <section className={`close close-${mode}`} id="contact" ref={ref} aria-labelledby="contact-title">
      {motionOn && <motion.i className="close-dome" style={{ scaleY: dome }} aria-hidden="true" />}
      <ContactSky mode={mode} motionOn={motionOn} sound={sound} />
      <div className="sunwrap" aria-hidden="true" onClick={e => { const s = e.currentTarget; s.classList.remove('set'); void s.offsetWidth; s.classList.add('set'); secret('sun'); }}><motion.div className="sun" style={motionOn ? { y: sunY, opacity: mode === 'storm' ? 0.2 : sunOpacity } : undefined} /></div>
      <div className="wrap">
        <span className="label"><Hanko n="04" />Contact</span>
        <h2 id="contact-title">The tea is warm. Bring me a problem worth solving.</h2>
        <p>Open to software and AI engineering internships and new grad roles. Email is fastest.</p>
        <div className="mail"><Orbit text="Class of 2027 · Open to internships and new grad roles · "><code>{EMAIL}</code></Orbit><button className="btn solid" type="button" onClick={copy}>Copy email</button></div>
        <Constellation />
      </div>
      <SkyCrane />
      <SeaBand />
    </section>
  );
}

// The last view, painted like a print: the sky of the moment, the sun (or the moon) rising over an ink landscape,
// folded paper clouds drifting above the ridges; stars and an aurora at night, rain and lightning in a storm,
// birds by day.
function ContactSky({ mode, motionOn, sound }) {
  return (
    <div className="csky" aria-hidden="true">
      {mode === 'night' && <span className="csky-stars" />}
      {mode === 'night' && <Aurora />}
      {motionOn && mode === 'storm' && <div className="csky-storm"><Storm sound={sound} /></div>}
      {motionOn && (mode === 'dawn' || mode === 'day' || mode === 'dusk') && <SkyFlock crane={mode !== 'day'} />}
      <PaperClouds />
      <InkLand />
    </div>
  );
}

function SeaBand() {
  const ref = useRef(null);
  useEffect(() => {
    const NS = 'http://www.w3.org/2000/svg', svg = ref.current;
    if (svg.childNodes.length) return;
    const el = (t, a, p) => { const e = document.createElementNS(NS, t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); (p || svg).appendChild(e); return e; };
    const defs = el('defs', {}), pat = el('pattern', { id: 'sg', width: 80, height: 40, patternUnits: 'userSpaceOnUse' }, defs);
    for (let k = -2; k <= 4; k++) for (let i = -1; i <= 2; i++) { const x = 80 * i + 40 * (((k % 2) + 2) % 2), y = 20 * k; [40, 30, 20, 10].forEach((r, j) => el('circle', { cx: x, cy: y, r, fill: j % 2 ? '#2a4a78' : '#1d3557', stroke: '#fff8ee', 'stroke-width': 1.2, 'stroke-opacity': 0.5 }, pat)); }
    const wave = (P, amp, base, n, fill, foam, cls) => { let d = 'M0 ' + base; for (let i = 0; i < n; i++) d += ` Q${i * P + P / 4} ${base - amp} ${i * P + P / 2} ${base} T${(i + 1) * P} ${base}`; const g = el('g', { class: cls }); el('path', { d: d + ' V200 H0Z', fill }, g); if (foam) el('path', { d, fill: 'none', stroke: '#fff8ee', 'stroke-width': 3, 'stroke-linecap': 'round' }, g); };
    wave(200, 12, 90, 10, '#7fa3c9', false, 'sea-s'); wave(400, 20, 120, 6, '#2a4a78', true, 'sea-s'); wave(400, 18, 150, 8, 'url(#sg)', true, 'sea-s r');
  }, []);
  return <svg ref={ref} className="waves" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" />;
}

export function Footer() {
  return <footer><div className="wrap"><span>Rayyan Syed, 2026. Drawn with the Daybreak design system.</span><span>Art after Kawase Hasui, Katsushika Hokusai, Utagawa Hiroshige and Kano Chikanobu: public domain prints via Wikimedia Commons and The Met.</span></div></footer>;
}
