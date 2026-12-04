// thepiash.com/r/<id> — serves the password page / viewer for a shared delivery report.
// The page itself is static (public/tools/report-viewer.html); the report data stays encrypted.
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const target = new URL('/tools/report-viewer', req.url);
  let res: Response | null = null;
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const env = (await getCloudflareContext({ async: true })).env as unknown as { ASSETS?: { fetch: (r: Request | URL) => Promise<Response> } };
    if (env.ASSETS) res = await env.ASSETS.fetch(target);
  } catch { /* next dev */ }
  if (!res || !res.ok) res = await fetch(target);
  return new Response(await res.text(), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' },
  });
}
