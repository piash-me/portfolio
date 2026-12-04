// POST: start a new shared report · GET: list shared reports. Owner only (publish key).
// Both also run the auto-delete of expired reports.
import { NextResponse } from 'next/server';
import { checkPublishKey, newId, listObjects, getManifest, isExpired, putObject, cleanup, reportIds, capBytes, MAX_REPORT_BYTES } from '@/lib/reportStore';

export const dynamic = 'force-dynamic';
const deny = () => NextResponse.json({ error: 'Publish key is not valid.' }, { status: 401 });

export async function POST(req: Request) {
  if (!checkPublishKey(req)) return deny();
  const removed = await cleanup();
  const body = await req.json().catch(() => ({}));
  const need = Math.max(0, Number(body.bytes) || 0);
  if (need > MAX_REPORT_BYTES) return NextResponse.json({ error: `This report is too large to share (${(need / 1048576).toFixed(0)} MB, limit ${MAX_REPORT_BYTES / 1048576} MB). Share a shorter period.` }, { status: 413 });
  const used = (await listObjects('reports/')).reduce((s, x) => s + x.size, 0);
  const cap = capBytes();
  if (need > cap) return NextResponse.json({ error: `This report (${(need / 1048576).toFixed(0)} MB) is larger than the storage limit (${(cap / 1048576).toFixed(0)} MB).` }, { status: 507 });
  if (used + need > cap) {
    return NextResponse.json({ error: `Storage limit reached: ${(used / 1048576).toFixed(0)} MB used of ${(cap / 1048576).toFixed(0)} MB. Delete or shorten old reports in "My shared reports", then publish again.`, used, cap }, { status: 507 });
  }
  const id = newId();
  await putObject(`reports/${id}/start.json`, new TextEncoder().encode(JSON.stringify({ at: new Date().toISOString() })), 'application/json');
  return NextResponse.json({ id, removed, used, cap });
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
  return NextResponse.json({ reports: out, removed, totalSize: items.reduce((s, x) => s + x.size, 0), cap: capBytes() });
}
