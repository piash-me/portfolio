// Storage for shared delivery reports (Cloudflare R2, binding "REPORTS").
// Everything stored here is already encrypted in the browser (AES-GCM, key derived from
// the report password). The server never sees passwords or readable data.
// `next dev` without Cloudflare bindings falls back to ./.report-store on disk.
import crypto from 'crypto';

type R2Obj = { key: string; size: number };
type R2Like = {
  put(key: string, value: ArrayBuffer | Uint8Array | string, opts?: unknown): Promise<unknown>;
  get(key: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer> } | null>;
  list(opts: { prefix?: string; cursor?: string; limit?: number }): Promise<{ objects: R2Obj[]; truncated: boolean; cursor?: string }>;
  delete(keys: string | string[]): Promise<void>;
};

export const ID_RE = /^[A-Za-z0-9]{16}$/;
export const NAME_RE = /^(manifest\.json|f\d{1,3}-\d{1,4}\.bin)$/;
export const MAX_CHUNK = 8 * 1024 * 1024;
export const MAX_DAYS = 365;
// Hard storage cap (protection against charges). R2 free tier is 10 GB; default cap 2 GB.
export const capBytes = () => Math.max(50, Number(process.env.REPORT_STORAGE_CAP_MB || 2048)) * 1024 * 1024;
export const MAX_REPORT_BYTES = 300 * 1024 * 1024; // one report can never be larger than this

async function bucket(): Promise<R2Like | null> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const ctx = await getCloudflareContext({ async: true });
    return ((ctx.env as Record<string, unknown>).REPORTS as R2Like) ?? null;
  } catch {
    return null;
  }
}

// ---- local fallback (dev only)
async function local() {
  const fs = (await import('fs')).promises;
  const path = await import('path');
  const dir = path.join(process.cwd(), '.report-store');
  return { fs, path, dir };
}

export function newId() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(16), (x) => abc[x % abc.length]).join('');
}

export function checkPublishKey(req: Request): boolean {
  const want = process.env.REPORT_PUBLISH_KEY || '';
  const got = req.headers.get('x-publish-key') || '';
  if (want.length < 12) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function putObject(key: string, data: Uint8Array, contentType = 'application/octet-stream') {
  const b = await bucket();
  if (b) { await b.put(key, data, { httpMetadata: { contentType } }); return; }
  const { fs, path, dir } = await local();
  const f = path.join(dir, key);
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, data);
}

export async function getObject(key: string): Promise<Uint8Array | null> {
  const b = await bucket();
  if (b) { const o = await b.get(key); return o ? new Uint8Array(await o.arrayBuffer()) : null; }
  const { fs, path, dir } = await local();
  try { return new Uint8Array(await fs.readFile(path.join(dir, key))); } catch { return null; }
}

export async function listObjects(prefix: string): Promise<R2Obj[]> {
  const b = await bucket();
  const out: R2Obj[] = [];
  if (b) {
    let cursor: string | undefined;
    do {
      const r = await b.list({ prefix, cursor, limit: 1000 });
      out.push(...r.objects.map((o) => ({ key: o.key, size: o.size })));
      cursor = r.truncated ? r.cursor : undefined;
    } while (cursor);
    return out;
  }
  const { fs, path, dir } = await local();
  const walk = async (d: string) => {
    let ents: import('fs').Dirent[] = [];
    try { ents = await fs.readdir(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) await walk(f);
      else {
        const key = path.relative(dir, f).split(path.sep).join('/');
        if (key.startsWith(prefix)) out.push({ key, size: (await fs.stat(f)).size });
      }
    }
  };
  await walk(dir);
  return out;
}

export async function deletePrefix(prefix: string) {
  const items = await listObjects(prefix);
  const b = await bucket();
  if (b) { for (let i = 0; i < items.length; i += 1000) await b.delete(items.slice(i, i + 1000).map((x) => x.key)); }
  else {
    const { fs, path, dir } = await local();
    await fs.rm(path.join(dir, prefix), { recursive: true, force: true });
  }
  return items.length;
}

export type Manifest = { v: number; created: string; expires: string; days?: number; salt: string; iter: number; box: string };

export async function getManifest(id: string): Promise<Manifest | null> {
  const b = await getObject(`reports/${id}/manifest.json`);
  if (!b) return null;
  try { return JSON.parse(new TextDecoder().decode(b)); } catch { return null; }
}

export const isExpired = (m: Manifest) => Date.now() > Date.parse(m.expires);

export function reportIds(items: R2Obj[]) {
  return Array.from(new Set(items.map((x) => x.key.split('/')[1]).filter(Boolean)));
}

// Auto-delete: runs whenever the owner publishes or opens the report list (daily use keeps storage clean).
// Removes expired reports, and uploads that never finished after 6 hours.
export async function cleanup() {
  const items = await listObjects('reports/');
  let removed = 0;
  for (const id of reportIds(items)) {
    const m = await getManifest(id);
    if (m && !isExpired(m)) continue;
    if (!m) {
      const start = await getObject(`reports/${id}/start.json`).catch(() => null);
      const t = start ? Date.parse(JSON.parse(new TextDecoder().decode(start)).at) : 0;
      if (t && Date.now() - t < 6 * 3600e3) continue; // still uploading
    }
    await deletePrefix(`reports/${id}/`);
    removed++;
  }
  return removed;
}
