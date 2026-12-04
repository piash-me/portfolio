// PATCH: change the auto-delete date (extend or shorten) · DELETE: remove a report now. Owner only.
import { NextResponse } from 'next/server';
import { checkPublishKey, deletePrefix, getManifest, putObject, ID_RE, MAX_DAYS } from '@/lib/reportStore';

export const dynamic = 'force-dynamic';
type P = { params: Promise<{ id: string }> };
const deny = () => NextResponse.json({ error: 'Publish key is not valid.' }, { status: 401 });

export async function PATCH(req: Request, props: P) {
  const { id } = await props.params;
  if (!checkPublishKey(req)) return deny();
  if (!ID_RE.test(id)) return NextResponse.json({ error: 'Bad id' }, { status: 400 });
  const m = await getManifest(id);
  if (!m) return NextResponse.json({ error: 'Report not found' }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const now = Date.now();
  let t: number;
  if (body.expires) t = Date.parse(body.expires);                                   // exact new date
  else t = Math.max(now, Date.parse(m.expires)) + Number(body.addDays || 0) * 864e5; // extend by N days
  if (!isFinite(t) || t <= now) return NextResponse.json({ error: 'Choose a future date' }, { status: 400 });
  t = Math.min(t, now + MAX_DAYS * 864e5);
  m.expires = new Date(t).toISOString();
  await putObject(`reports/${id}/manifest.json`, new TextEncoder().encode(JSON.stringify(m)), 'application/json');
  return NextResponse.json({ id, expires: m.expires });
}

export async function DELETE(req: Request, props: P) {
  const { id } = await props.params;
  if (!checkPublishKey(req)) return deny();
  if (!ID_RE.test(id)) return NextResponse.json({ error: 'Bad id' }, { status: 400 });
  return NextResponse.json({ deleted: await deletePrefix(`reports/${id}/`) });
}
