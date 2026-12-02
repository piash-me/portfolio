'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { openMail, whatsappUrl } from '@/lib/contact';
import Link from 'next/link';
import { getProjects, projects as fallbackProjects, type Project } from '@/lib/projects';
import { getSiteSettings, fallbackSiteSettings, type SiteSettings } from '@/lib/siteSettings';
import { getSkills, fallbackSkills, type SkillCategory } from '@/lib/skills';
import {
  ArrowRight, Download, Mail, Truck, BarChart3, Bot, Users, Database, Sparkles,
  Github, Linkedin, ExternalLink, Check, MapPin, Facebook, Instagram,
  Twitter, MessageCircle, Youtube, Music2, Link2, MessageSquare, Send, Palette, Image as ImageIcon, BookOpen,
} from 'lucide-react';

function useTypingEffect(words: string[], typingSpeed = 55, pauseTime = 1400) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (words.length === 0) return;
    const current = words[wordIndex % words.length];
    let timeout: ReturnType<typeof setTimeout>;
    if (!deleting && text.length < current.length) {
      timeout = setTimeout(() => setText(current.slice(0, text.length + 1)), typingSpeed);
    } else if (!deleting && text.length === current.length) {
      timeout = setTimeout(() => setDeleting(true), pauseTime);
    } else if (deleting && text.length > 0) {
      timeout = setTimeout(() => setText(current.slice(0, text.length - 1)), typingSpeed / 1.6);
    } else if (deleting && text.length === 0) {
      setDeleting(false);
      setWordIndex((i) => i + 1);
    }
    return () => clearTimeout(timeout);
  }, [text, deleting, wordIndex, words, typingSpeed, pauseTime]);

  return text;
}

function useCountUp(target: number, duration = 1600) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { threshold: 0.4 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
      else setValue(target);
    };
    requestAnimationFrame(step);
  }, [visible, target, duration]);

  return [ref, value] as const;
}

const NODE_COUNT = 7;

function SignalPath() {
  return (
    <div className="relative w-full max-w-2xl h-20 mx-auto mt-10 select-none">
      <svg viewBox="0 0 700 60" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{ stopColor: 'var(--series-1)' }} />
            <stop offset="55%" style={{ stopColor: 'var(--series-1)' }} />
            <stop offset="100%" style={{ stopColor: 'var(--series-2)' }} />
          </linearGradient>
        </defs>
        {Array.from({ length: NODE_COUNT - 1 }).map((_, i) => {
          const x1 = 30 + i * (640 / (NODE_COUNT - 1));
          const x2 = 30 + (i + 1) * (640 / (NODE_COUNT - 1));
          const isDataSegment = i >= NODE_COUNT - 3;
          return (
            <line key={i} x1={x1} y1="30" x2={x2} y2="30" stroke="url(#pathGrad)" strokeWidth={1.5}
              strokeDasharray={isDataSegment ? '4 5' : '0'} opacity={0.6} className="signal-line"
              style={{ animationDelay: `${i * 0.18}s` }} />
          );
        })}
        {Array.from({ length: NODE_COUNT }).map((_, i) => {
          const x = 30 + i * (640 / (NODE_COUNT - 1));
          const isData = i >= NODE_COUNT - 3;
          return (
            <circle key={i} cx={x} cy="30" r={isData ? 4 : 5} className="signal-node" style={{ fill: isData ? 'var(--series-2)' : 'var(--series-1)', animationDelay: `${i * 0.18}s` }} />
          );
        })}
      </svg>
      <div className="flex justify-between text-[10px] font-mono tracking-wider text-fg-muted mt-1 px-1 select-none">
        <span>ROUTES · SLA · FLEET</span>
        <span style={{ color: 'color-mix(in srgb, var(--fg) 75%, transparent)' }}>SIGNAL · INSIGHT · SCALE</span>
      </div>
    </div>
  );
}

const professions = [
  { title: 'Data Analyst', icon: BarChart3, color: 'var(--series-2)', desc: 'Turns operational numbers — OTD, CPD/CPO, rider utilization — into dashboards and decisions.' },
  { title: 'Operations Leader', icon: Truck, color: 'var(--series-1)', desc: 'Applies that skill inside last-mile operations — fleets, SLAs, rider performance, nationwide.' },
  { title: 'Process Improver', icon: Bot, color: 'var(--series-3)', desc: 'Finds root causes and builds repeatable fixes, automating what used to be manual reporting.' },
];

function RoleOrbit3D() {
  const icons = [
    { Icon: Truck, color: 'var(--series-1)', offset: 0 },
    { Icon: BarChart3, color: 'var(--series-2)', offset: 120 },
    { Icon: Bot, color: 'var(--series-3)', offset: 240 },
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10" style={{ perspective: 600 }}>
      <div className="role-orbit-spin relative w-44 h-44" style={{ transformStyle: 'preserve-3d' }}>
        {icons.map(({ Icon, color, offset }, i) => (
          <div key={i} className="absolute inset-0 flex items-center justify-center" style={{ transform: `rotateY(${offset}deg) translateZ(90px)` }}>
            <Icon size={26} style={{ color }} className="opacity-40" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfessionFlip() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setFlipped(true);
      setTimeout(() => {
        setIndex((i) => (i + 1) % professions.length);
        setFlipped(false);
      }, 500);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  const p = professions[index];
  const Icon = p.icon;

  return (
    <div className="relative flex flex-col items-center">
      <RoleOrbit3D />
      <div className="w-full max-w-[320px]" style={{ perspective: 1000 }}>
        <div
          className="glass rounded-2xl px-7 py-5 text-center"
          style={{
            transform: flipped ? 'rotateX(-100deg)' : 'rotateX(0deg)',
            opacity: flipped ? 0 : 1,
            transformOrigin: 'top center',
            transition: 'transform 0.5s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.4s ease',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="flex items-center justify-center gap-2.5">
            <Icon size={18} style={{ color: p.color }} />
            <h3 className="text-fg font-semibold text-sm m-0">{p.title}</h3>
          </div>
          <p className="text-fg-muted text-xs leading-relaxed mt-2 m-0">{p.desc}</p>
        </div>
      </div>
      <div className="flex gap-1.5 mt-3.5">
        {professions.map((_, i) => (
          <span key={i} className="w-1.5 h-1.5 rounded-full transition-colors" style={{ background: i === index ? 'rgb(var(--accent-rgb))' : 'var(--hairline-strong)' }} />
        ))}
      </div>
    </div>
  );
}

// Skills come from Sanity without an icon field (component references can't be
// stored in a CMS), so a category's display icon is inferred from its label.
function iconForSkillLabel(label: string) {
  const l = label.toLowerCase();
  if (l.includes('data') || l.includes('bi') || l.includes('analy')) return BarChart3;
  if (l.includes('automat') || l.includes('ai')) return Bot;
  if (l.includes('lead') || l.includes('team')) return Users;
  if (l.includes('operat') || l.includes('delivery') || l.includes('fleet')) return Truck;
  return Sparkles;
}

// Same idea for social links — the platform name picked in the admin panel maps to an icon.
function iconForPlatform(platform: string) {
  switch (platform) {
    case 'LinkedIn': return Linkedin;
    case 'GitHub': return Github;
    case 'Facebook': return Facebook;
    case 'Instagram': return Instagram;
    case 'X (Twitter)': return Twitter;
    case 'WhatsApp': return MessageCircle;
    case 'YouTube': return Youtube;
    case 'TikTok': return Music2;
    case 'Discord': return MessageSquare;
    case 'Telegram': return Send;
    case 'Dribbble': return Palette;
    case 'Behance': return ImageIcon;
    case 'Medium': return BookOpen;
    default: return Link2;
  }
}

export default function HomePage() {
  const [settings, setSettings] = useState<SiteSettings>(fallbackSiteSettings);
  const [skills, setSkills] = useState<SkillCategory[]>(fallbackSkills);
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    getSiteSettings().then(setSettings);
    getSkills().then(setSkills);
    getProjects().then(setProjects);
  }, []);

  const typedRole = useTypingEffect(settings.roleTags);
  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects = (activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory))
    .slice()
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

  // Headline supports "|" to mark gradient-colored text:
  //   One pipe:  "plain text |gradient to the end"
  //   Two pipes: "plain text |gradient section| more plain text" — highlights just the middle part
  const headlineParts = settings.heroHeadline.split('|');
  const headlinePlain = headlineParts[0] || '';
  const headlineGrad = headlineParts.length >= 2 ? headlineParts[1] : '';
  const headlineAfter = headlineParts.length >= 3 ? headlineParts.slice(2).join('|') : '';

  return (
    <main>
      {/* HERO */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-25">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full blur-[110px] float-slow hero-glow" style={{ background: 'color-mix(in srgb, rgb(var(--accent-rgb)) 25%, transparent)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full blur-[110px] float-slow hero-glow" style={{ background: 'color-mix(in srgb, rgb(var(--accent-soft-rgb)) 25%, transparent)', animationDelay: '2s' }} />
        </div>

        <div className="relative z-10 grid md:grid-cols-[1.3fr_0.7fr] items-center gap-10 max-w-5xl fade-up text-center md:text-left">
          <div>
            <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-4 select-none">{settings.heroEyebrow}</p>
            <h1 className="display-font text-4xl sm:text-6xl font-semibold leading-tight text-fg">
              {headlinePlain}{headlineGrad && <span className="grad-text">{headlineGrad}</span>}{headlineAfter}
            </h1>
            <p className="mt-5 text-lg text-fg-muted h-7">
              {typedRole}<span className="inline-block w-[2px] h-5 bg-accent ml-1 align-middle animate-pulse" />
            </p>
            <p className="mt-4 text-fg-muted max-w-xl leading-relaxed mx-auto md:mx-0">
              {settings.heroSubtext}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-8">
              <a href={settings.cvUrl || '/cv.pdf'} download className="flex items-center gap-2 px-6 py-3 rounded-full bg-btn-primary text-btn-primary-fg font-medium text-sm hover:brightness-110 transition-colors">
                <Download size={16} /> Download CV
              </a>
              <a href="#projects" className="flex items-center gap-2 px-6 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                View Projects <ArrowRight size={16} />
              </a>
              <button type="button" onClick={() => openMail(settings.email)} className="flex items-center gap-2 px-6 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                <Mail size={16} /> Send me a mail
              </button>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-6 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </div>

          <div className="flex justify-center md:justify-end">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64">
              <div className="absolute -inset-3 rounded-[2rem] blur-2xl photo-glow" style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), rgb(var(--accent-soft-rgb)))' }} />
              <div className="absolute -inset-1.5 rounded-[2.25rem] photo-ring" style={{ border: '1.5px solid rgb(var(--accent-rgb))' }} />
              <div className="absolute -inset-1.5 rounded-[2.25rem] photo-ring-dark" style={{ border: '1.5px solid transparent' }} />
              <div className="relative w-full h-full rounded-[2rem] glass overflow-hidden flex items-center justify-center">
                <Image src={settings.photoUrl || '/photo.jpg'} alt={settings.name} fill className="object-cover object-[50%_20%]" priority sizes="(min-width: 640px) 256px, 224px" />
              </div>
              <div className="absolute -bottom-3 -right-3 px-3.5 py-1.5 rounded-full bg-btn-primary text-btn-primary-fg mono-font text-[10px] font-semibold shadow-lg">
                {settings.badgeText}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full flex justify-center relative z-10">
          <SignalPath />
        </div>
        <div className="mt-8 relative z-10 text-center">
          <p className="mono-font text-[10px] tracking-[0.25em] text-fg-faint mb-3 select-none">WHAT THIS LOOKS LIKE DAY TO DAY</p>
          <ProfessionFlip />
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-6">
        {(settings.stats || []).map((s) => {
          const [ref, value] = useCountUp(s.value);
          return (
            <div key={s.label} ref={ref} className="text-center glass rounded-2xl py-8">
              <p className="mono-font text-3xl sm:text-4xl font-semibold text-fg">{value}{s.suffix}</p>
              <p className="text-xs text-fg-muted mt-2 tracking-wide">{s.label}</p>
            </div>
          );
        })}
      </section>

      {/* ABOUT */}
      <section id="about" className="max-w-4xl mx-auto px-6 py-24">
        <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-3">ABOUT</p>
        <h2 className="display-font text-3xl sm:text-4xl text-fg mb-12">{settings.aboutHeadline}</h2>
        <div className="relative pl-8 border-l border-hairline space-y-10">
          {(settings.timeline || []).map((t, i) => (
            <div key={i} className="relative">
              <div className="absolute -left-[41px] top-1 w-3.5 h-3.5 rounded-full bg-obsidian border-2 border-accent" />
              <p className="mono-font text-xs text-accent-ink mb-1">{t.year}</p>
              <h3 className="text-fg font-medium text-lg">{t.title}</h3>
              <p className="text-accent-ink text-xs font-medium mt-0.5">{t.company}</p>
              <p className="text-fg-muted text-sm mt-1.5 max-w-lg">{t.description}</p>
            </div>
          ))}
        </div>
        {settings.learningNote && (
          <p className="text-fg-muted text-sm italic mt-10 pt-8 border-t border-hairline max-w-lg">
            {settings.learningNote}
          </p>
        )}
      </section>

      {/* SKILLS */}
      <section id="skills" className="max-w-5xl mx-auto px-6 py-24">
        <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-3">CAPABILITIES</p>
        <h2 className="display-font text-3xl sm:text-4xl text-fg mb-12">Operational depth, analytical range.</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          {skills.map((group) => {
            const Icon = iconForSkillLabel(group.label);
            return (
              <div key={group.label} className="rounded-2xl glass p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `color-mix(in srgb, ${group.colorHex} 14%, transparent)` }}>
                    <Icon size={18} style={{ color: group.colorHex }} />
                  </div>
                  <h3 className="text-fg font-medium">{group.label}</h3>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {(group.skills || []).map((sk) => (
                    <li key={sk.name} className="px-3 py-1.5 rounded-full border border-hairline text-xs text-fg-muted">{sk.name}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="max-w-5xl mx-auto px-6 py-24">
        <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-3">PROJECTS</p>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <h2 className="display-font text-3xl sm:text-4xl text-fg">Work that moved real numbers.</h2>
          <div className="flex gap-2 flex-wrap">
            {categories.map((c) => (
              <button key={c} onClick={() => setActiveCategory(c)}
                className={`px-4 py-1.5 rounded-full text-xs border transition-colors ${
                  activeCategory === c ? 'bg-btn-primary text-btn-primary-fg border-btn-primary' : 'border-hairline text-fg-muted hover:border-hairline-strong'
                }`}>{c}</button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          {filteredProjects.slice(0, 4).map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="rounded-2xl glass p-6 group block">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="mono-font text-[10px] px-2 py-1 rounded-full border border-hairline text-fg-muted">{p.tag}</span>
                  {p.featured && <span className="text-[10px] mono-font text-accent-ink">★ Featured</span>}
                </div>
                <span className={`text-[10px] mono-font ${p.status === 'Live' ? 'text-ok' : 'text-warn'}`}>{p.status}</span>
              </div>
              <h3 className="text-fg font-medium text-lg mb-2 flex items-center gap-2">
                {p.title}
                <ExternalLink size={14} className="text-fg-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </h3>
              <p className="text-fg-muted text-sm leading-relaxed">{p.summary}</p>
            </Link>
          ))}
        </div>
        {filteredProjects.length > 4 && (
          <div className="text-center mt-10">
            <Link href="/projects" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-hairline text-sm text-fg-muted hover:border-accent/50 hover:text-accent-ink transition-colors">
              View All {filteredProjects.length} Projects <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* CONTACT */}
      <footer id="contact" className="max-w-4xl mx-auto px-6 py-24 text-center border-t border-hairline">
        <Database className="mx-auto mb-4 text-accent-ink" size={28} />
        <h2 className="display-font text-2xl sm:text-3xl text-fg mb-3">Let&apos;s talk about improving operations with data.</h2>
        <p className="text-fg-muted text-sm max-w-md mx-auto mb-10">Open to Operations, Data Analyst, and Business Intelligence opportunities.</p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <button type="button" onClick={() => openMail(settings.email)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-btn-primary text-btn-primary-fg font-medium text-sm hover:brightness-110 transition-colors">
            <Mail size={16} /> Send me a mail
          </button>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-hairline-strong text-fg font-medium text-sm hover:border-accent hover:text-accent-ink transition-colors">
            <MessageCircle size={16} /> Chat on WhatsApp
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <span className="flex items-center gap-2 px-5 py-2.5 rounded-full glass text-sm text-fg-muted"><MapPin size={15} /> {settings.location}</span>
        </div>
        <div className="flex flex-wrap justify-center gap-5 text-fg-muted">
          {(settings.socialLinks || []).filter((l) => l.platform !== 'WhatsApp').map((link) => {
            const Icon = iconForPlatform(link.platform);
            return (
              <a key={link.platform + link.url} href={link.url} target="_blank" rel="noopener noreferrer" title={link.label || link.platform}>
                <Icon size={18} className="hover:text-fg transition-colors" />
              </a>
            );
          })}
        </div>
      </footer>
    </main>
  );
}
