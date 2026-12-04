// PUT: upload one encrypted piece (owner only) · GET: read one encrypted piece (anyone with the link —
// unreadable without the password). Expired reports are never served.
import { NextResponse } from 'next/server';
import { checkPublishKey, putObject, getObject, getManifest, isExpired, ID_RE, NAME_RE, MAX_CHUNK, MAX_DAYS } from '@/lib/reportStore';

export const dynamic = 'force-dynamic';
type P = { params: Promise<{ id: string; name: string }> };

export async function PUT(req: Request, props: P) {
  const { id, name } = await props.params;
  if (!checkPublishKey(req)) return NextResponse.json({ error: 'Publish key is not valid.' }, { status: 401 });
  if (!ID_RE.test(id) || !NAME_RE.test(name)) return NextResponse.json({ error: 'Bad name' }, { status: 400 });
  const body = new Uint8Array(await req.arrayBuffer());
  if (!body.length || body.length > MAX_CHUNK) return NextResponse.json({ error: 'Piece too large' }, { status: 413 });
  if (name === 'manifest.json') {
    try {
      const m = JSON.parse(new TextDecoder().decode(body));
      const exp = Date.parse(m.expires);
      if (!m.salt || !m.box || !(exp > Date.now()) || exp > Date.now() + (MAX_DAYS + 1) * 864e5) throw new Error();
    } catch {
      return NextResponse.json({ error: 'Bad manifest' }, { status: 400 });
    }
  }
  await putObject(`reports/${id}/${name}`, body, name.endsWith('.json') ? 'application/json' : 'application/octet-stream');
  return NextResponse.json({ ok: true, size: body.length });
}

export async function GET(_req: Request, props: P) {
  const { id, name } = await props.params;
  const nf = () => NextResponse.json({ error: 'This report link is not valid or has expired.' }, { status: 404 });
  if (!ID_RE.test(id) || !NAME_RE.test(name)) return nf();
  const m = await getManifest(id);
  if (!m || isExpired(m)) return nf();
  if (name === 'manifest.json') return NextResponse.json(m, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  const b = await getObject(`reports/${id}/${name}`);
  if (!b) return nf();
  return new NextResponse(b as unknown as BodyInit, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'private, max-age=300', 'X-Robots-Tag': 'noindex' } });
}
