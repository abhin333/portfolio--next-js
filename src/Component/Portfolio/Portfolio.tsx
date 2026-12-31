"use client";

import React from "react";
import { motion, MotionConfig } from "framer-motion";
import Image from "next/image";

import MOVIE from "../../../public/assets/movie-logo.jpg";

type Commit = { title: string; note: string; link?: string };
type Job = {
  branch: string;
  company: string;
  role: string;
  summary: string;
  color: string;
  commits: Commit[];
};

const JOBS: Job[] = [
  {
    branch: "tiqr-labs",
    company: "TiQr Labs",
    role: "Frontend Developer · Oct 2024 – Dec 2025",
    summary:
      "Developed and optimized event-management platforms using React.js and Next.js.",
    color: "#22d3ee",
    commits: [
      {
        title: "TiQr Store",
        note: "E-commerce platform · React.js, Firebase",
        link: "https://tiqr.store/",
      },
      {
        title: "TiQr Events",
        note: "Event management · Next.js, Payload CMS",
        link: "https://tiqr.events/",
      },
      { title: "Kuilf", note: "Community platform · React.js, Firebase" },
      { title: "TDMC", note: "Digital platform · Next.js, MongoDB" },
      { title: "ITFOK", note: "Event platform · React.js, Firebase" },
      {
        title: "Kerala Sangeetha Nataka Akademi",
        note: "Official website · Next.js, Tailwind CSS",
      },
    ],
  },
  {
    branch: "kiebot-kannur-mizone",
    company: "Kiebot & Kannur Mizone",
    role: "React Developer · ~4 months",
    summary:
      "Worked on React.js projects and contributed to frontend development.",
    color: "#c084fc",
    commits: [],
  },
];

const inView = {
  initial: { opacity: 0, x: 24 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: { duration: 0.45 },
};

// Curve that leaves main (top row) or rejoins it (bottom row)
const Curve = ({ color, join }: { color: string; join?: boolean }) => (
  <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden>
    <path d="M14 0 V64" stroke="#475569" strokeWidth="3" fill="none" />
    <motion.path
      d={join ? "M46 0 C46 30 14 20 14 48" : "M14 16 C14 44 46 34 46 64"}
      stroke={color}
      strokeWidth="3"
      fill="none"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    />
    <circle
      cx="14"
      cy={join ? 48 : 16}
      r="7"
      fill="#0b1220"
      stroke={color}
      strokeWidth="3"
    />
  </svg>
);

const Portfolio = () => (
  <MotionConfig reducedMotion="user">
    <section id="experience" className="tr">
      <div className="container">
        <h2>Work Experience</h2>
        <div className="tr-panel">
          {JOBS.map((job) => (
            <div
              key={job.branch}
              style={{ "--c": job.color } as React.CSSProperties}
            >
              <div className="tr-row">
                <Curve color={job.color} />
                <motion.div className="tr-body" {...inView}>
                  <code>{job.branch}</code>
                </motion.div>
              </div>

              <ul>
                <li className="tr-row">
                  <span className="tr-lanes is-head" aria-hidden />
                  <motion.div className="tr-body" {...inView}>
                    <h3>{job.company}</h3>
                    <b>{job.role}</b>
                    <p>{job.summary}</p>
                  </motion.div>
                </li>
                {job.commits.map((c) => (
                  <li key={c.title} className="tr-row">
                    <span className="tr-lanes" aria-hidden />
                    <motion.div className="tr-body tr-commit" {...inView}>
                      <div>
                        <h4>{c.title}</h4>
                        <p>{c.note}</p>
                      </div>
                      {c.link && (
                        <a
                          href={c.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${c.title}`}
                        >
                          ↗
                        </a>
                      )}
                    </motion.div>
                  </li>
                ))}
              </ul>

              <div className="tr-row">
                <Curve color={job.color} join />
              </div>
            </div>
          ))}

          <div style={{ "--c": "#facc15" } as React.CSSProperties}>
            <div className="tr-row">
              <Curve color="#facc15" />
              <motion.div className="tr-body" {...inView}>
                <code>personal/movie-app</code>
              </motion.div>
            </div>

            <div className="tr-row">
              <span className="tr-lanes" aria-hidden />
              <motion.article className="tr-body tr-card" {...inView}>
                <div className="tr-shot">
                  <Image
                    src={MOVIE}
                    alt="Screenshot of Movie App"
                    fill
                    sizes="(max-width: 768px) 100vw, 320px"
                  />
                </div>
                <div className="tr-info">
                  <h4>Movie App</h4>
                  <p>
                    Movie discovery web app with search, genre and rating
                    filters, powered by the TMDB API.
                  </p>
                  <p>React, TMDB API, Axios</p>
                  <div className="tr-links">
                    <a
                      href="https://moviesnew.netlify.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Live demo ↗
                    </a>
                    <a
                      href="https://github.com/abhin333/movies"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Code ↗
                    </a>
                  </div>
                </div>
              </motion.article>
            </div>

            <div className="tr-row">
              <Curve color="#facc15" join />
            </div>
          </div>
        </div>
      </div>
    </section>
    <style dangerouslySetInnerHTML={{ __html: CSS }} />
  </MotionConfig>
);

const CSS = `
  .tr { padding: 5rem 0; color: #e2e8f0; }
  .tr h2 { font-family: 'Space Grotesk', sans-serif; font-size: clamp(2rem, 5vw, 3.2rem); margin: 0 0 1.5rem; }
  .tr-panel { background: #0b1220; border: 1px solid #1e293b; border-radius: 16px; padding: 1rem; overflow: hidden; }
  .tr ul { list-style: none; margin: 0; padding: 0; }
  .tr-row { display: flex; gap: .75rem; }
  .tr-row > svg { flex: none; display: block; }
  .tr-lanes { position: relative; flex: none; width: 64px; }
  .tr-lanes::before, .tr-lanes::after { content: ""; position: absolute; top: 0; bottom: 0; width: 3px; }
  .tr-lanes::before { left: 12.5px; background: #475569; }
  .tr-lanes::after { left: 44.5px; background: var(--c); }
  .tr-lanes { background: radial-gradient(circle at 46px 24px, #0b1220 4px, var(--c) 5px 8px, transparent 9px); }
  .tr-lanes::after { z-index: -1; }
  .tr-panel { position: relative; isolation: isolate; }
  .tr-body { flex: 1; min-width: 0; padding: .6rem 0; align-self: center; }
  .tr code { display: inline-block; color: var(--c); border: 1px solid var(--c); border-radius: 6px; padding: .15rem .6rem; font-family: 'JetBrains Mono', monospace; font-size: .75rem; overflow-wrap: anywhere; }
  .tr h3 { margin: 0 0 .25rem; font-size: 1.4rem; }
  .tr h4 { margin: 0 0 .15rem; font-size: 1.05rem; }
  .tr b { color: var(--c); font-weight: 500; font-size: .9rem; }
  .tr p { margin: .25rem 0 0; color: #94a3b8; line-height: 1.5; font-size: .9rem; }
  .tr-commit { display: flex; align-items: center; justify-content: space-between; gap: .75rem; border-radius: 10px; padding: .6rem .75rem; transition: background .2s; }
  .tr-commit:hover { background: #15213a; }
  .tr-commit a { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--c); color: var(--c); text-decoration: none; }
  .tr-commit a:hover { background: var(--c); color: #06121f; }
  .tr-card { display: flex; flex-wrap: wrap; gap: 1rem; margin: .5rem 0; padding: 1rem; border: 1px solid var(--c); border-radius: 12px; }
  .tr-shot { position: relative; flex: 1 1 200px; max-width: 320px; aspect-ratio: 16 / 10; border-radius: 8px; overflow: hidden; }
  .tr-shot img { object-fit: cover; }
  .tr-info { flex: 2 1 220px; }
  .tr-links { display: flex; gap: 1.25rem; margin-top: .75rem; }
  .tr-links a { color: var(--c); font-weight: 600; }
`;

export default Portfolio;
