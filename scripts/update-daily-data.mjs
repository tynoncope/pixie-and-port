/**
 * Daily Snapshot Updater for Pixie & Port (Node 18+ ESM, zero npm deps)
 *
 * Runs once a day via .github/workflows/daily-update.yml to refresh:
 *   1. Live AIS positions for all 8 Disney Cruise Line ships (if VESSELFINDER_API_KEY is set)
 *   2. Daily cruise fare snapshots (if CRUISE_FEED_URL is set to a licensed JSON feed)
 *   3. Timestamps & price-change deltas vs. yesterday's snapshot
 *
 * Usage:
 *   node scripts/update-daily-data.mjs
 *
 * Optional Environment Variables (GitHub Actions Repository Secrets):
 *   VESSELFINDER_API_KEY   - VesselFinder / MarineTraffic AIS API key for real ship coordinates
 *   CRUISE_FEED_URL        - Licensed cruise pricing JSON feed (e.g., affiliate/agency partner API)
 *   AMADEUS_CLIENT_ID      - Optional Amadeus Self-Service API ID for flight price benchmarks
 *   AMADEUS_CLIENT_SECRET  - Optional Amadeus Self-Service API secret
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const FEED_PATH = path.resolve('data/daily-feed.json');

// Official IMO numbers for the Disney Cruise Line fleet (used by AIS providers)
const SHIP_IMOS = {
  magic: '9126807',
  wonder: '9126819',
  dream: '9434254',
  fantasy: '9445590',
  wish: '9834739',
  treasure: '9834741',
  destiny: '9834753',
  adventure: '9808986'
};

// Common destination port coordinates for automatic route-line rendering
const PORT_COORDS = {
  'port canaveral': [28.41, -80.60],
  'fort lauderdale': [26.09, -80.12],
  'port everglades': [26.09, -80.12],
  'castaway cay': [26.08, -77.54],
  'lookout cay': [24.63, -76.16],
  'nassau': [25.08, -77.35],
  'cozumel': [20.51, -86.95],
  'grand cayman': [19.30, -81.38],
  'tortola': [18.42, -64.62],
  'st. thomas': [18.34, -64.93],
  'vancouver': [49.29, -123.11],
  'juneau': [58.30, -134.42],
  'skagway': [59.45, -135.32],
  'ketchikan': [55.34, -131.65],
  'barcelona': [41.35, 2.17],
  'naples': [40.84, 14.26],
  'civitavecchia': [42.09, 11.79],
  'rome': [42.09, 11.79],
  'livorno': [43.55, 10.30],
  'villefranche': [43.70, 7.31],
  'singapore': [1.27, 103.86],
  'marina bay': [1.27, 103.86]
};

function resolvePortCoords(label, fallbackLat, fallbackLng) {
  const lower = String(label || '').toLowerCase();
  for (const [key, coords] of Object.entries(PORT_COORDS)) {
    if (lower.includes(key)) return { nextLat: coords[0], nextLng: coords[1] };
  }
  return { nextLat: fallbackLat, nextLng: fallbackLng };
}

async function fetchLiveAISPositions(existingShips) {
  const vesselApiKey = process.env.VESSELAPI_KEY;
  if (vesselApiKey) {
    console.log('Fetching live ship positions from VesselAPI...');
    const updatedShips = { ...existingShips };
    let hitCount = 0;
    for (const [slug, imo] of Object.entries(SHIP_IMOS)) {
      try {
        const url = `https://api.vesselapi.com/v1/vessel/${imo}/position?filter.idType=imo`;
        const res = await fetch(url, { headers: { Authorization: `Bearer ${vesselApiKey}` } });
        if (!res.ok) {
          console.warn(`VesselAPI skipped ${slug} (${imo}): HTTP ${res.status}`);
          continue;
        }
        const json = await res.json();
        const pos = json.vesselPosition || json.data || json;
        const lat = Number(pos.latitude ?? pos.lat);
        const lng = Number(pos.longitude ?? pos.lon ?? pos.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

        const speed = Number(pos.sog ?? pos.speed ?? 0);
        const course = pos.cog ?? pos.heading;
        updatedShips[slug] = {
          ...updatedShips[slug],
          lat,
          lng,
          speedKnots: Number(speed.toFixed(1)),
          currentStatus: speed > 1.0 ? 'At Sea' : 'In Port',
          heading: course !== undefined && course !== null ? `${Math.round(Number(course))}°` : updatedShips[slug].heading,
          lastAISUpdate: pos.timestamp || new Date().toISOString()
        };
        hitCount++;
      } catch (err) {
        console.warn(`VesselAPI error for ${slug}:`, err.message);
      }
    }
    if (hitCount > 0) return { ships: updatedShips, updated: true };
  }

  const apiKey = process.env.VESSELFINDER_API_KEY;
  if (!apiKey) {
    console.log('No VESSELAPI_KEY or VESSELFINDER_API_KEY set — keeping existing ship coordinates.');
    return { ships: existingShips, updated: false };
  }

  const imoList = Object.values(SHIP_IMOS).join(',');
  const url = `https://api.vesselfinder.com/vessels?userkey=${encodeURIComponent(apiKey)}&imo=${imoList}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`AIS API failed: HTTP ${res.status}`);
  const payload = await res.json();

  const updatedShips = { ...existingShips };
  for (const row of payload) {
    const ais = row.AIS || row;
    const slug = Object.keys(SHIP_IMOS).find(k => SHIP_IMOS[k] === String(ais.IMO));
    if (!slug) continue;
    const speed = Number(ais.SPEED || 0);
    const destLabel = ais.DESTINATION || updatedShips[slug].nextPort;
    const destCoords = resolvePortCoords(destLabel, updatedShips[slug].nextLat, updatedShips[slug].nextLng);
    updatedShips[slug] = {
      ...updatedShips[slug],
      lat: Number(ais.LATITUDE ?? updatedShips[slug].lat),
      lng: Number(ais.LONGITUDE ?? updatedShips[slug].lng),
      nextPort: destLabel,
      ...destCoords,
      speedKnots: speed,
      currentStatus: speed > 1.0 ? 'At Sea' : 'In Port',
      heading: ais.COURSE !== undefined ? `${ais.COURSE}°` : updatedShips[slug].heading,
      lastAISUpdate: new Date().toISOString()
    };
  }
  return { ships: updatedShips, updated: true };
}

async function fetchLiveCruisePrices(existingPrices) {
  const feedUrl = process.env.CRUISE_FEED_URL;
  if (!feedUrl) {
    console.log('No CRUISE_FEED_URL set — keeping existing cruise fare snapshot.');
    return { cruisePrices: existingPrices, updated: false };
  }

  const res = await fetch(feedUrl);
  if (!res.ok) throw new Error(`Cruise feed failed: HTTP ${res.status}`);
  const fresh = await res.json(); // expected shape: { "wish-4n-bahamas": 1190, ... }

  const updatedPrices = { ...existingPrices };
  for (const [cruiseId, newPrice] of Object.entries(fresh)) {
    const prev = existingPrices[cruiseId]?.pricePerPerson ?? newPrice;
    const priceNum = Number(newPrice);
    updatedPrices[cruiseId] = {
      pricePerPerson: priceNum,
      deltaYesterday: Math.round(priceNum - prev),
      low30d: Math.min(existingPrices[cruiseId]?.low30d ?? priceNum, priceNum)
    };
  }
  return { cruisePrices: updatedPrices, updated: true };
}

async function main() {
  const raw = await fs.readFile(FEED_PATH, 'utf8');
  const current = JSON.parse(raw);

  const now = new Date();
  const next = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  next.setUTCHours(6, 0, 0, 0);

  const aisResult = await fetchLiveAISPositions(current.ships);
  const priceResult = await fetchLiveCruisePrices(current.cruisePrices);

  const anyLive = aisResult.updated || priceResult.updated;
  const output = {
    schemaVersion: 1,
    lastUpdated: now.toISOString(),
    nextScheduledUpdate: next.toISOString(),
    sourceMode: anyLive ? 'live-api' : 'sample-snapshot',
    sourceNote: anyLive
      ? `Updated automatically via GitHub Actions (AIS: ${aisResult.updated ? 'live' : 'cached'}, Prices: ${priceResult.updated ? 'live' : 'cached'})`
      : 'Illustrative daily snapshot — add VESSELFINDER_API_KEY and/or CRUISE_FEED_URL secrets to switch to live daily API data.',
    ships: aisResult.ships,
    cruisePrices: priceResult.cruisePrices
  };

  await fs.writeFile(FEED_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(`Updated ${FEED_PATH} (mode: ${output.sourceMode})`);
}

main().catch(err => {
  console.error('Daily update error:', err);
  process.exit(1);
});
