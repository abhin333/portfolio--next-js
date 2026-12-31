"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  MotionConfig,
  useInView,
  useReducedMotion,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FaNodeJs, FaReact } from "react-icons/fa";
import {
  SiFirebase,
  SiNextdotjs,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import Me from "../../../public/assets/me-about.png";

const ORBIT = [
  { Icon: FaReact, name: "React", color: "#22d3ee" },
  { Icon: SiNextdotjs, name: "Next.js", color: "#f8fafc" },
  { Icon: SiTypescript, name: "TypeScript", color: "#60a5fa" },
  { Icon: FaNodeJs, name: "Node.js", color: "#4ade80" },
  { Icon: SiFirebase, name: "Firebase", color: "#fb923c" },
  { Icon: SiTailwindcss, name: "Tailwind CSS", color: "#38bdf8" },
];

const STATS = [
  { label: "Years experience", value: 1 },
  { label: "Clients", value: 5 },
  { label: "Projects", value: 10 },
];

function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!seen) return;
    const run = animate(0, to, {
      duration: still ? 0 : 1.6,
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => run.stop();
  }, [seen, to, still]);

  return <span ref={ref}>{n}+</span>;
}

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay },
});

const About = () => (
  <MotionConfig reducedMotion="user">
    <section id="about" className="or">
      <div className="container or-grid">
        <div className="or-space">
          <div className="or-photo">
            <Image src={Me} alt="Abhin V, web developer" fill sizes="220px" />
          </div>
          <ul className="or-ring">
            {ORBIT.map(({ Icon, name, color }, i) => (
              <li
                key={name}
                style={{ "--a": `${i * 60}deg`, color } as React.CSSProperties}
              >
                <span title={name} role="img" aria-label={name}>
                  <Icon size={24} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <motion.p className="or-hello" {...rise()}>
            About me
          </motion.p>
          <motion.h2 {...rise(0.1)}>
            I turn ideas into <em>fast, friendly</em> web apps.
          </motion.h2>
          <motion.p className="or-bio" {...rise(0.2)}>
            I&apos;m Abhin, a full-stack web developer working with React,
            Next.js and Node.js. At Tiqr Labs I built event management
            platforms, with a strong eye for design and detail.
          </motion.p>

          <motion.div className="or-stats" {...rise(0.3)}>
            {STATS.map((s) => (
              <div key={s.label}>
                <strong>
                  <Count to={s.value} />
                </strong>
                <span>{s.label}</span>
              </div>
            ))}
          </motion.div>

          <motion.div {...rise(0.4)}>
            <Link href="#contact" className="or-btn">
              Let&apos;s Talk →
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
    <style dangerouslySetInnerHTML={{ __html: CSS }} />
  </MotionConfig>
);

const CSS = `
  .or { padding: 6rem 0; color: #f8fafc; overflow-x: clip; }
  .or-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center; }
  .or-space { --s: min(420px, 86vw); position: relative; width: var(--s); height: var(--s); margin: 0 auto; }
  .or-space::before { content: ""; position: absolute; inset: 28px; border-radius: 50%; border: 1px dashed rgba(34,211,238,.35); }
  .or-photo { position: absolute; inset: 22%; border-radius: 50%; overflow: hidden; box-shadow: 0 0 70px rgba(34,211,238,.45); }
  .or-photo img { object-fit: cover; }
  .or-ring { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; animation: or-spin 24s linear infinite; }
  .or-ring li { position: absolute; top: 50%; left: 50%; width: 56px; height: 56px; margin: -28px; transform: rotate(var(--a)) translateY(calc(var(--s) / -2 + 28px)) rotate(calc(var(--a) * -1)); }
  .or-ring span { display: grid; place-items: center; width: 100%; height: 100%; border-radius: 50%; background: #0b1220; border: 1px solid currentColor; box-shadow: 0 0 18px -4px currentColor; animation: or-spin 24s linear infinite reverse; }
  .or-hello { color: #22d3ee; font-weight: 600; margin: 0 0 .75rem; }
  .or h2 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(2rem, 4.5vw, 3.4rem); line-height: 1.1; letter-spacing: -0.03em; margin: 0 0 1.25rem; }
  .or h2 em { font-style: normal; background: linear-gradient(90deg, #22d3ee, #a855f7); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .or-bio { color: #94a3b8; line-height: 1.8; margin: 0 0 2rem; }
  .or-stats { display: flex; flex-wrap: wrap; gap: 2.5rem; margin-bottom: 2rem; }
  .or-stats strong { display: block; font-size: 2.4rem; color: #22d3ee; }
  .or-stats span { color: #94a3b8; font-size: .85rem; }
  .or-btn { display: inline-block; padding: .8rem 1.6rem; border-radius: 99px; background: linear-gradient(90deg, #22d3ee, #a855f7); color: #06121f; font-weight: 700; }
  @keyframes or-spin { to { rotate: 360deg; } }
  @media (max-width: 768px) { .or-grid { grid-template-columns: 1fr; } }
  @media (prefers-reduced-motion: reduce) { .or-ring, .or-ring span { animation: none; } }
`;

export default About;
