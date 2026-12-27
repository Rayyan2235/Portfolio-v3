import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePrefs } from '../prefs.jsx';

// A fourth round of pieces after award winning portfolios, kept to one canvas or plain transforms.

// Ink words, after the scroll linked paragraph reveals on Apple's product pages and Olivier Larose's breakdown of
// them: every word starts as a faint wash and inks in, one after another, as the line scrolls up the screen.
function Word({ children, range, progress }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span className="iw" style={{ opacity }}>{children} </motion.span>;
}
export function InkWords({ parts, className = '' }) {
  const { motionOn } = usePrefs();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] });
  const words = parts.flatMap(({ text, cls }) => text.split(' ').map(w => [w, cls]));
  if (!motionOn) return <p className={className}>{parts.map(({ text, cls }, i) => (cls ? <span key={i} className={cls}>{text} </span> : `${text} `))}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map(([w, cls], i) => {
        const word = <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>;
        return cls ? <span key={i} className={cls}>{word}</span> : word;
      })}
    </p>
  );
}

// Print gallery zoom, after exoape.com's project pages as taken apart in Olivier Larose's "Zoom Parallax": seven
// prints pinned in a screen, each scaled from its own centre at a different rate, so the middle one grows to fill
// the screen while the others fly past the edges. The middle print is Red Fuji, which hands over to the mountain
// sky in the contact section below.
const ZOOM = [
  { src: '/art/story/red-fuji-clear.jpg', s: 4 },
  { src: '/art/story/fireworks.jpg', s: 5 },
  { src: '/art/story/kameido.jpg', s: 6 },
  { src: '/art/story/gotenyama.jpg', s: 5 },
  { src: '/art/mountains.jpg', s: 6 },
  { src: '/art/story/kinryuzan.jpg', s: 8 },
  { src: '/art/story/terashima.jpg', s: 9 }
];
function ZoomTile({ src, s, i, progress }) {
  const scale = useTransform(progress, [0, 1], [1, s]);
  return (
    <motion.div className={`zp-el z${i}`} style={{ scale }}>
      <div className="zp-img"><img src={src} alt="" loading="lazy" decoding="async" draggable={false} /></div>
    </motion.div>
  );
}
export function ZoomPrints() {
  const { motionOn } = usePrefs();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const lineY = useTransform(scrollYProgress, [0.72, 0.92], [24, 0]);
  if (!motionOn) return null;
  // the caption fades through --zp in CSS: scroll linked opacity set straight from a motion value never applied here
  return (
    <section ref={ref} className="zp" aria-label="Prints from the road">
      <motion.div className="zp-sticky" style={{ '--zp': scrollYProgress }}>
        {ZOOM.map((z, i) => <ZoomTile key={z.src} {...z} i={i} progress={scrollYProgress} />)}
        <motion.p className="zp-line" style={{ y: lineY }}>Every road on this page ends at the same mountain.</motion.p>
      </motion.div>
    </section>
  );
}
