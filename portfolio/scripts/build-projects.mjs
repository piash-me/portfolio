// Reads content/projects/*.md and writes lib/projects.generated.json.
// Runs automatically before `dev` and `build` (see package.json), so adding a Markdown
// file to content/projects is all it takes to add a project to the site.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'content', 'projects');
const out = join(root, 'lib', 'projects.generated.json');

const parseValue = (v) => {
  v = v.trim();
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('[') && v.endsWith(']')) return v.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean);
  return v.replace(/^["']|["']$/g, '');
};

const projects = [];
for (const file of readdirSync(dir)) {
  if (!file.endsWith('.md') || file.startsWith('_') || file.toLowerCase() === 'readme.md') continue;
  const raw = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.warn(`[projects] skipped ${file}: missing --- header`); continue; }
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    meta[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
  }
  const sections = {};
  let cur = null;
  for (const line of m[2].split('\n')) {
    const h = line.match(/^##\s+(.+)$/);
    if (h) { cur = h[1].trim().toLowerCase(); sections[cur] = []; } else if (cur) sections[cur].push(line);
  }
  const sec = (k) => (sections[k] || []).join('\n').trim();
  if (!meta.title) { console.warn(`[projects] skipped ${file}: no title`); continue; }
  const p = {
    slug: file.replace(/\.md$/, ''),
    title: meta.title,
    category: meta.category || 'Projects',
    tag: meta.tag || meta.category || '',
    status: ['Live', 'In Progress', 'Archived'].includes(meta.status) ? meta.status : 'Live',
    summary: meta.summary || '',
    problem: sec('problem'),
    solution: sec('solution'),
    impact: sec('impact'),
    tools: Array.isArray(meta.tools) ? meta.tools : [],
    date: String(meta.date || ''),
    featured: meta.featured === true,
  };
  for (const k of ['githubUrl', 'liveUrl', 'toolType', 'toolFileUrl', 'embedUrl']) if (meta[k]) p[k] = meta[k];
  projects.push(p);
}
projects.sort((a, b) => String(b.date).localeCompare(String(a.date)));
writeFileSync(out, JSON.stringify(projects, null, 2) + '\n');
console.log(`[projects] ${projects.length} project(s) -> lib/projects.generated.json`);
