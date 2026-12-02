import { NextRequest, NextResponse } from 'next/server';

// Powers Preview & Validate's "Get real road distance" and "Check vs Google"
// buttons in public/tools/geofence-generator.html. Runs server-side, so
// Google's REST API also works directly here with no CORS workaround.
//
// /api/tools/geofence-distance?provider=ors&lat1=..&lng1=..&lat2=..&lng2=..&profile=..&key=..

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const provider = searchParams.get('provider');
    const lat1 = parseFloat(searchParams.get('lat1') || '');
    const lng1 = parseFloat(searchParams.get('lng1') || '');
    const lat2 = parseFloat(searchParams.get('lat2') || '');
    const lng2 = parseFloat(searchParams.get('lng2') || '');
    const profile = searchParams.get('profile') || 'driving-car';
    const key = searchParams.get('key') || undefined;

    if ([lat1, lng1, lat2, lng2].some((n) => Number.isNaN(n))) {
      return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 });
    }

    const a: [number, number] = [lat1, lng1];
    const b: [number, number] = [lat2, lng2];
    let km: number;
    switch (provider) {
      case 'ors':
        km = await orsDistance(a, b, profile, key || process.env.ORS_API_KEY);
        break;
      case 'here':
        km = await hereDistance(a, b, key || process.env.HERE_API_KEY);
        break;
      case 'tomtom':
        km = await tomtomDistance(a, b, key || process.env.TOMTOM_API_KEY);
        break;
      case 'mapbox':
        km = await mapboxDistance(a, b, key || process.env.MAPBOX_API_KEY);
        break;
      case 'google':
        km = await googleDistance(a, b, key || process.env.GOOGLE_MAPS_API_KEY);
        break;
      default:
        return NextResponse.json({ error: 'Unknown provider: ' + provider }, { status: 400 });
    }
    return NextResponse.json({ km });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}

async function orsDistance([lat1, lng1]: [number, number], [lat2, lng2]: [number, number], profile: string, key?: string) {
  if (!key) throw new Error('No OpenRouteService API key configured');
  // ORS retired api.openrouteservice.org in favor of api.heigit.org (shut off
  // Sept 28, 2026) — https://ask.openrouteservice.org/t/.../7912
  const r = await fetch(`https://api.heigit.org/openrouteservice/v2/directions/${profile}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ coordinates: [[lng1, lat1], [lng2, lat2]] })
  });
  if (!r.ok) throw new Error(`ORS ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.routes[0].summary.distance / 1000;
}

async function hereDistance([lat1, lng1]: [number, number], [lat2, lng2]: [number, number], key?: string) {
  if (!key) throw new Error('No HERE API key configured');
  const r = await fetch(`https://router.hereapi.com/v8/routes?transportMode=car&origin=${lat1},${lng1}&destination=${lat2},${lng2}&return=summary&apiKey=${key}`);
  if (!r.ok) throw new Error(`HERE ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.routes[0].sections[0].summary.length / 1000;
}

async function tomtomDistance([lat1, lng1]: [number, number], [lat2, lng2]: [number, number], key?: string) {
  if (!key) throw new Error('No TomTom API key configured');
  const r = await fetch(`https://api.tomtom.com/routing/1/calculateRoute/${lat1},${lng1}:${lat2},${lng2}/json?key=${key}`);
  if (!r.ok) throw new Error(`TomTom ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.routes[0].summary.lengthInMeters / 1000;
}

async function mapboxDistance([lat1, lng1]: [number, number], [lat2, lng2]: [number, number], key?: string) {
  if (!key) throw new Error('No Mapbox API key configured');
  const r = await fetch(`https://api.mapbox.com/directions/v5/mapbox/driving/${lng1},${lat1};${lng2},${lat2}?access_token=${key}`);
  if (!r.ok) throw new Error(`Mapbox ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  return d.routes[0].distance / 1000;
}

async function googleDistance([lat1, lng1]: [number, number], [lat2, lng2]: [number, number], key?: string) {
  if (!key) throw new Error('No Google Maps API key configured');
  const r = await fetch(`https://maps.googleapis.com/maps/api/directions/json?origin=${lat1},${lng1}&destination=${lat2},${lng2}&key=${key}`);
  if (!r.ok) throw new Error(`Google ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  if (d.status !== 'OK') throw new Error('Google Directions: ' + d.status);
  return d.routes[0].legs[0].distance.value / 1000;
}
