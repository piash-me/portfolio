// POST: start a new shared report · GET: list shared reports. Owner only (publish key).
// Both also run the auto-delete of expired reports.
import { NextResponse } from 'next/server';
import { checkPublishKey, newId, listObjects, getManifest, isExpired, putObject, cleanup, reportIds } from '@/lib/reportStore';

export const dynamic = 'force-dynamic';
const deny = () => NextResponse.json({ error: 'Publish key is not valid.' }, { status: 401 });

export async function POST(req: Request) {
  if (!checkPublishKey(req)) return deny();
  const removed = await cleanup();
  const id = newId();
  await putObject(`reports/${id}/start.json`, new TextEncoder().encode(JSON.stringify({ at: new Date().toISOString() })), 'application/json');
  return NextResponse.json({ id, removed });
}

export async function GET(req: Request) {
  if (!checkPublishKey(req)) return deny();
  const removed = await cleanup();
  const items = await listObjects('reports/');
  const out = [];
  for (const id of reportIds(items)) {
    const m = await getManifest(id);
    const size = items.filter((x) => x.key.startsWith(`reports/${id}/`)).reduce((s, x) => s + x.size, 0);
    out.push({ id, created: m?.created ?? null, expires: m?.expires ?? null, expired: m ? isExpired(m) : null, complete: !!m, size });
  }
  out.sort((a, b) => String(b.created).localeCompare(String(a.created)));
  return NextResponse.json({ reports: out, removed, totalSize: items.reduce((s, x) => s + x.size, 0) });
}
