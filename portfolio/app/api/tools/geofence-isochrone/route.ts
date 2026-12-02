import { NextRequest, NextResponse } from 'next/server';

// Generates the route-distance fence polygon server-side, so the browser
// (on any network, including an office firewall) never calls
// ORS/HERE/TomTom/Mapbox directly.
//
// Called by public/tools/geofence-generator.html as:
// /api/tools/geofence-isochrone?provider=ors&lat=..&lng=..&km=..&profile=..&smoothing=..&key=..
// "key" is optional — if not supplied, the matching environment variable is used.

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const provider = searchParams.get('provider');
    const lat = parseFloat(searchParams.get('lat') || '');
    const lng = parseFloat(searchParams.get('lng') || '');
    const km = parseFloat(searchParams.get('km') || '');
    const profile = searchParams.get('profile') || 'driving-car';
    const smoothing = parseInt(searchParams.get('smoothing') || '25') || 25;
    const key = searchParams.get('key') || undefined;

    if ([lat, lng, km].some((n) => Number.isNaN(n))) {
      return NextResponse.json({ error: 'Invalid lat/lng/km' }, { status: 400 });
    }

    let coordinates: number[][];
    switch (provider) {
      case 'ors':
        coordinates = await fromORS(lat, lng, km, profile, smoothing, key || process.env.ORS_API_KEY);
        break;
      case 'here':
        coordinates = await fromHERE(lat, lng, km, key || process.env.HERE_API_KEY);
        break;
      case 'tomtom':
        coordinates = await fromTomTom(lat, lng, km, key || process.env.TOMTOM_API_KEY);
        break;
      case 'mapbox':
        coordinates = await fromMapbox(lat, lng, km, key || process.env.MAPBOX_API_KEY);
        break;
      case 'google':
        coordinates = await fromGoogle(lat, lng, km, key || process.env.GOOGLE_MAPS_API_KEY);
        break;
      default:
        return NextResponse.json({ error: 'Unknown provider: ' + provider }, { status: 400 });
    }
    return NextResponse.json({ coordinates });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}

async function fromORS(lat: number, lng: number, km: number, profile: string, smoothing: number, key?: string) {
  if (!key) throw new Error('No OpenRouteService API key configured (set ORS_API_KEY in Vercel)');
  // ORS retired api.openrouteservice.org in favor of api.heigit.org (shut off
  // Sept 28, 2026) — https://ask.openrouteservice.org/t/.../7912
  const r = await fetch(`https://api.heigit.org/openrouteservice/v2/isochrones/${profile}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ locations: [[lng, lat]], range: [km * 1000], range_type: 'distance', smoothing, area_units: 'km' })
  });
  if (!r.ok) throw new Error(`ORS ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.features[0].geometry.coordinates[0];
}

async function fromHERE(lat: number, lng: number, km: number, key?: string) {
  if (!key) throw new Error('No HERE API key configured (set HERE_API_KEY in Vercel)');
  const r = await fetch(`https://isoline.router.hereapi.com/v8/isolines?transportMode=car&origin=${lat},${lng}&range[type]=distance&range[values]=${Math.round(km * 1000)}&apiKey=${key}`);
  if (!r.ok) throw new Error(`HERE ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  const ring = d.isolines[0].polygons[0].outer;
  const coords: number[][] = [];
  for (let i = 0; i < ring.length; i += 2) coords.push([ring[i + 1], ring[i]]);
  return coords;
}

async function fromTomTom(lat: number, lng: number, km: number, key?: string) {
  if (!key) throw new Error('No TomTom API key configured (set TOMTOM_API_KEY in Vercel)');
  const r = await fetch(`https://api.tomtom.com/routing/1/calculateReachableRange/${lat},${lng}/json?key=${key}&distanceBudgetInMeters=${Math.round(km * 1000)}&routeType=fastest&traffic=false`, { method: 'POST' });
  if (!r.ok) throw new Error(`TomTom ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.reachableRange.boundary.map((p: any) => [p.longitude, p.latitude]);
}

async function fromMapbox(lat: number, lng: number, km: number, key?: string) {
  if (!key) throw new Error('No Mapbox API key configured (set MAPBOX_API_KEY in Vercel)');
  const mins = Math.max(1, Math.round((km / 40) * 60));
  const r = await fetch(`https://api.mapbox.com/isochrone/v1/mapbox/driving/${lng},${lat}?contours_minutes=${mins}&polygons=true&access_token=${key}`);
  if (!r.ok) throw new Error(`Mapbox ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.features[0].geometry.coordinates[0];
}

// Google's Isochrones API is new (Preview, pre-GA as of mid-2026) and, like
// Mapbox, takes a travel-TIME budget rather than a distance budget — so km
// is converted to minutes with the same rough average-speed assumption used
// for Mapbox above. Being Preview, Google's own docs warn behavior may still
// change; validate results here before relying on them for real fences.
async function fromGoogle(lat: number, lng: number, km: number, key?: string) {
  if (!key) throw new Error('No Google Maps API key configured (set GOOGLE_MAPS_API_KEY in Vercel)');
  const mins = Math.max(1, Math.round((km / 40) * 60));
  const r = await fetch('https://isochrones.googleapis.com/v1/isochrones:generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'isochrone.geoJson'
    },
    body: JSON.stringify({
      location: { latitude: lat, longitude: lng },
      travelDuration: `${mins * 60}s`,
      travelMode: 'DRIVE'
    })
  });
  if (!r.ok) throw new Error(`Google Isochrones ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  const geo = d.isochrone?.geoJson;
  if (!geo) throw new Error('Google Isochrones: no geoJson in response');
  // geoJson is a bare geometry (Polygon or MultiPolygon), not a Feature.
  if (geo.type === 'Polygon') return geo.coordinates[0];
  if (geo.type === 'MultiPolygon') {
    // Multiple disconnected pieces can happen near rivers/islands/highway-only
    // stretches — take the ring with the most points as the main fence shape.
    return geo.coordinates.map((poly: number[][][]) => poly[0]).sort((a: number[][], b: number[][]) => b.length - a.length)[0];
  }
  throw new Error(`Google Isochrones: unexpected geometry type ${geo.type}`);
}
