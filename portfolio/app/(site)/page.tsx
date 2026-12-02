'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { openMail, whatsappUrl } from '@/lib/contact';
import { capabilities } from '@/lib/capabilities';
import Link from 'next/link';
import { getProjects, projects as fallbackProjects, type Project } from '@/lib/projects';
import { getSiteSettings, fallbackSiteSettings, type SiteSettings } from '@/lib/siteSettings';
import {
  ArrowRight, Download, Mail, Truck, BarChart3, Users, Database, Sparkles, Layers, Gauge, Zap, Workflow, Search,
  Github, Linkedin, ExternalLink, MapPin, Facebook, Instagram,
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

const NODE_COUNT = 7;

// Skills come from Sanity without an icon field (component references can't be
// stored in a CMS), so a category's display icon is inferred from its label.
function iconForCapability(icon: string) {
  switch (icon) {
    case 'truck': return Truck;
    case 'fleet': return Users;
    case 'plan': return Layers;
    case 'sla': return Gauge;
    case 'map': return MapPin;
    case 'bolt': return Zap;
    case 'project': return Workflow;
    case 'search': return Search;
    case 'chart': return BarChart3;
    case 'lead': return Users;
    default: return Sparkles;
  }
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
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    getSiteSettings().then(setSettings);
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

        <div className="relative z-10 grid md:grid-cols-[1.4fr_0.6fr] items-center gap-10 max-w-6xl fade-up text-center md:text-left">
          <div>
            <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-4 select-none">{settings.heroEyebrow}</p>
            <h1 className="display-font text-4xl sm:text-6xl font-semibold leading-tight text-fg">
              {headlinePlain}{headlineGrad && <span className="grad-text">{headlineGrad}</span>}{headlineAfter}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-fg-muted min-h-[2.75rem] sm:min-h-[1.75rem] leading-snug" aria-live="off">
              {typedRole}<span className="inline-block w-[2px] h-5 bg-accent ml-1 align-middle animate-pulse" />
            </p>
            <p className="mt-4 text-fg-muted max-w-xl leading-relaxed mx-auto md:mx-0">
              {settings.heroSubtext}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-8">
              <a href={settings.cvUrl || '/cv.pdf'} download className="flex items-center gap-2 px-5 py-3 rounded-full bg-btn-primary text-btn-primary-fg font-medium text-sm hover:brightness-110 transition-colors">
                <Download size={16} /> Download CV
              </a>
              <a href="#projects" className="flex items-center gap-2 px-5 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                View Projects <ArrowRight size={16} />
              </a>
              <button type="button" onClick={() => openMail(settings.email)} className="flex items-center gap-2 px-5 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                <Mail size={16} /> Send me a mail
              </button>
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-5 py-3 rounded-full border border-hairline text-sm hover:border-accent/50 hover:text-accent-ink transition-colors">
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
          </div>

          <div className="flex justify-center md:justify-end order-first md:order-last">
            <div className="relative w-52 sm:w-64 h-56 sm:w-64 sm:h-64">
              <div className="absolute -inset-3 rounded-[2rem] blur-2xl photo-glow" style={{ background: 'linear-gradient(135deg, rgb(var(--accent-rgb)), rgb(var(--accent-soft-rgb)))' }} />
              <div className="absolute -inset-1.5 rounded-[2.25rem] photo-ring" style={{ border: '1.5px solid rgb(var(--accent-rgb))' }} />
              <div className="absolute -inset-1.5 rounded-[2.25rem] photo-ring-dark" style={{ border: '1.5px solid transparent' }} />
              <div className="relative w-full h-full rounded-[2rem] glass overflow-hidden flex items-center justify-center">
                <Image src={settings.photoUrl || '/photo.jpg'} alt={settings.name} fill className="object-cover object-[50%_20%]" priority sizes="(min-width: 640px) 256px, 224px" />
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* ABOUT */}
      <section id="about" className="max-w-4xl mx-auto px-6 py-24 scroll-mt-16">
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

      {/* CAPABILITIES */}
      <section id="skills" className="max-w-5xl mx-auto px-6 py-24 scroll-mt-16">
        <p className="mono-font text-xs tracking-[0.3em] text-accent-ink mb-3">CAPABILITIES</p>
        <h2 className="display-font text-3xl sm:text-4xl text-fg mb-12">What I bring to an operation.</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {capabilities.map((c) => {
            const Icon = iconForCapability(c.icon);
            return (
              <div key={c.title} className="rounded-2xl glass p-6 hover:border-accent/40 border border-transparent transition-colors">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 bg-accent/15">
                  <Icon size={20} className="text-accent-ink" />
                </div>
                <h3 className="text-fg font-semibold mb-1.5">{c.title}</h3>
                <p className="text-sm text-fg-muted leading-relaxed">{c.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PROJECTS */}
      <section id="projects" className="max-w-5xl mx-auto px-6 py-24 scroll-mt-16">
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
        <p className="text-fg-muted text-sm max-w-md mx-auto mb-10">Open to operations, planning, project and analytics opportunities.</p>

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
        <p className="mt-10 text-xs text-fg-faint max-w-md mx-auto leading-relaxed">
          Designed and built by me with Next.js, Tailwind, Sanity and Vercel. Curious how? Just send me a message and I&apos;ll walk you through it.
        </p>
      </footer>
    </main>
  );
}
