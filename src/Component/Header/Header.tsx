"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import Link from "next/link";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import {
  BsCodeSlash,
  BsSoundwave,
  BsLightningChargeFill,
} from "react-icons/bs";
import { HiArrowUpRight } from "react-icons/hi2";
import { SiNextdotjs } from "react-icons/si";
import "./Header.css";

const SOCIAL_LINKS = [
  {
    href: "https://github.com/abhin333",
    icon: <FaGithub size={17} />,
    label: "GitHub",
  },
  {
    href: "https://linkedin.com/in/abhin",
    icon: <FaLinkedinIn size={17} />,
    label: "LinkedIn",
  },
  {
    href: "mailto:abhinpradeepan123@gmail.com",
    icon: <MdEmail size={18} />,
    label: "Email",
  },
];

const TECH_BADGES = [
  "Next.js",
  "React",
  "React Native CLI",
  "TypeScript",
  "Node.js",
  "MongoDB",
  "Tailwind",
];

const ROLES = [
  "Full-Stack Web Developer /Front end Developer",
  "Next.js & React Architect",
  "Interactive UI Craftsman",
];

const METRICS = [
  { value: "1+ Yr", label: "Experience" },
  { value: "10+", label: "Projects" },
  { value: "5+", label: "Clients" },
];

type TabKey = "config" | "skills";

const EASE_OUT: [number, number, number, number] = [0.4, 0, 0.2, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: EASE_OUT },
  }),
};

const Header = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>("config");

  // 3D Tilt motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 220,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-8, 8]), {
    stiffness: 220,
    damping: 24,
  });

  // Cycle roles smoothly
  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  // Mouse-tracking spotlight via CSS variables (zero re-renders)
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const section = sectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    section.style.setProperty("--mouse-x", `${x}%`);
    section.style.setProperty("--mouse-y", `${y}%`);
  };

  // 3D Card tilt + glass glare tracking
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
    card.style.setProperty("--card-x", `${(nx + 0.5) * 100}%`);
    card.style.setProperty("--card-y", `${(ny + 0.5) * 100}%`);
  };

  const handleCardMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Constellation particle animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particleCount = window.innerWidth < 768 ? 38 : 68;
    const particles = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 1.8 + 0.7,
      opacity: Math.random() * 0.45 + 0.15,
      isPurple: i % 4 === 0,
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.isPurple
          ? `rgba(168, 85, 247, ${p.opacity})`
          : `rgba(34, 211, 238, ${p.opacity})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 115) * 0.12})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const triggerAiAudio = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("trigger-ai-audio", {
          detail: { prompt: "introduce" },
        }),
      );
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="hero-section"
    >
      {/* Constellation Canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Interactive Spotlight, Vignette & Ambient Orbs */}
      <div className="hero-spotlight" />
      <div className="hero-vignette" />
      <div className="hero-orb hero-orb--cyan" />
      <div className="hero-orb hero-orb--purple" />
      <div className="hero-orb hero-orb--pink" />

      <div className="container hero-container">
        <div className="hero-grid">
          {/* Left Column: Editorial Intro */}
          <div className="hero-content">
            {/* Status Pill */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
              className="hero-status-pill"
            >
              <span className="hero-status-dot-wrap">
                <span className="hero-status-ring" />
                <span className="hero-status-dot" />
              </span>
              <span>Available for work &amp; projects</span>
            </motion.div>

            {/* Eyebrow */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.08}
              className="hero-eyebrow"
            >
              <span className="hero-eyebrow-line" />
              <span>Hello, World — I&apos;m</span>
            </motion.div>

            {/* Name */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.16}
              className="hero-name-wrap"
            >
              <div className="hero-name-aura" aria-hidden="true" />
              <h1 className="hero-name">
                <span className="gradient-text">Abhin.v</span>
              </h1>
            </motion.div>

            {/* Animated Role Switcher */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.22}
              className="hero-role-row"
            >
              <span className="hero-role-prefix">&gt;_</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={ROLES[roleIndex]}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  {ROLES[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </motion.div>

            {/* Dynamic Headline */}
            <motion.h2
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.28}
              className="hero-headline"
            >
              Crafting{" "}
              <span className="gradient-text-cyan">Fast, Interactive</span>{" "}
              &amp; <span style={{ color: "#a855f7" }}>Scalable</span> Web
              Experiences
            </motion.h2>

            {/* Bio */}
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.34}
              className="hero-bio"
            >
              Full-Stack Web Developer specializing in React, Next.js &amp;
              TypeScript. Building performant, accessible, and visually refined
              digital products.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.42}
              className="hero-cta-group"
            >
              <Link href="#projects" className="btn-primary hero-btn-shine">
                <BsCodeSlash size={16} />
                <span>Explore Projects</span>
              </Link>

              <Link href="#contact" className="btn-outline">
                <MdEmail size={16} />
                <span>Contact Me</span>
              </Link>
            </motion.div>

            {/* Social Links */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.5}
              className="hero-socials"
            >
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="hero-social-link"
                >
                  {link.icon}
                  <span className="hero-social-label">{link.label}</span>
                  <HiArrowUpRight size={13} className="hero-social-arrow" />
                </a>
              ))}
            </motion.div>
          </div>

          {/* Right Column: 3D Tilt Glassmorphic Terminal & Stack Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT }}
            className="hero-visual"
          >
            <motion.div
              ref={cardRef}
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={{ rotateX, rotateY }}
              className="hero-card-3d"
            >
              {/* Floating Z-axis Chips */}
              <div className="hero-float-chip hero-float-chip--top">
                <SiNextdotjs size={14} style={{ color: "#22d3ee" }} />
                <span>Next.js 16</span>
              </div>

              <div className="hero-float-chip hero-float-chip--bottom">
                <BsLightningChargeFill size={13} style={{ color: "#c084fc" }} />
                <span>99% Performance</span>
              </div>

              <div className="hero-card-beam">
                <div className="hero-card">
                  <div className="hero-card-glare" />

                  {/* Window Top Bar */}
                  <div className="hero-card-header">
                    <div className="hero-window-dots" aria-hidden="true">
                      <span style={{ background: "#ff5f56" }} />
                      <span style={{ background: "#ffbd2e" }} />
                      <span style={{ background: "#27c93f" }} />
                    </div>

                    <div className="hero-card-tabs" role="tablist">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "config"}
                        onClick={() => setActiveTab("config")}
                        className={`hero-card-tab ${
                          activeTab === "config" ? "hero-card-tab--active" : ""
                        }`}
                      >
                        abhin.config.ts
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "skills"}
                        onClick={() => setActiveTab("skills")}
                        className={`hero-card-tab ${
                          activeTab === "skills" ? "hero-card-tab--active" : ""
                        }`}
                      >
                        stack.json
                      </button>
                    </div>

                    <span className="hero-card-badge">
                      <span className="hero-card-badge-dot" />
                      LIVE
                    </span>
                  </div>

                  {/* Code Preview */}
                  <div className="hero-code-body">
                    <AnimatePresence mode="wait">
                      {activeTab === "config" ? (
                        <motion.div
                          key="config"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="hero-code-line">
                            <span className="hero-line-num">1</span>
                            <span>
                              <span className="code-kw">const</span>{" "}
                              <span className="code-var">developer</span>{" "}
                              <span className="code-punct">=</span>{" "}
                              <span className="code-punct">{"{"}</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">2</span>
                            <span>
                              {"  "}
                              <span className="code-prop">name</span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                &quot;Abhin.v&quot;
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">3</span>
                            <span>
                              {"  "}
                              <span className="code-prop">focus</span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                &quot;Full-Stack Web /Front end Developer&quot;
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">4</span>
                            <span>
                              {"  "}
                              <span className="code-prop">Skills</span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                &quot;Next js &amp; React js &quot; React Native
                                CLI&quot;
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">5</span>
                            <span>
                              {"  "}
                              <span className="code-prop">available</span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-bool">true</span>
                              <span className="hero-cursor" />
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">6</span>
                            <span>
                              <span className="code-punct">{"};"}</span>
                            </span>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="skills"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="hero-code-line">
                            <span className="hero-line-num">1</span>
                            <span className="code-punct">{"{"}</span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">2</span>
                            <span>
                              {"  "}
                              <span className="code-prop">
                                &quot;frontend&quot;
                              </span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                [&quot;Next.js&quot;, &quot;React&quot;]
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">3</span>
                            <span>
                              {"  "}
                              <span className="code-prop">
                                &quot;language&quot;
                              </span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                &quot;TypeScript&quot;
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">4</span>
                            <span>
                              {"  "}
                              <span className="code-prop">
                                &quot;backend&quot;
                              </span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                [&quot;Node.js&quot;, &quot;MongoDB&quot;]
                              </span>
                              <span className="code-punct">,</span>
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">5</span>
                            <span>
                              {"  "}
                              <span className="code-prop">
                                &quot;styling&quot;
                              </span>
                              <span className="code-punct">:</span>{" "}
                              <span className="code-str">
                                &quot;Tailwind + Motion&quot;
                              </span>
                              <span className="hero-cursor" />
                            </span>
                          </div>
                          <div className="hero-code-line">
                            <span className="hero-line-num">6</span>
                            <span className="code-punct">{"}"}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Core Stack */}
                  <div className="hero-card-stack">
                    <div className="hero-card-section-label">Core Stack</div>
                    <div className="hero-tech-grid">
                      {TECH_BADGES.map((tech) => (
                        <span key={tech} className="hero-tech-pill">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mini Metrics */}
                  <div className="hero-card-metrics">
                    {METRICS.map((item) => (
                      <div key={item.label} className="hero-metric">
                        <div className="hero-metric-val">{item.value}</div>
                        <div className="hero-metric-label">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Down */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="hero-scroll-wrap"
        >
          <a href="#about" className="hero-scroll-link">
            <span className="hero-scroll-mouse" aria-hidden="true">
              <motion.span
                className="hero-scroll-wheel"
                animate={{ y: [0, 10, 0], opacity: [1, 0.35, 1] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.6,
                  ease: "easeInOut",
                }}
              />
            </span>
            <span>Scroll to explore</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default Header;
