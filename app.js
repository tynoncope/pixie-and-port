// Pixie & Port — Live Disney Cruise Fleet Tracker
// Focused strictly on live AIS positions, voyage routes, past/upcoming stops & 2027 fleet schedule.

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

const PORT_COORDS = {
  'port canaveral': [28.41, -80.60],
  'fort lauderdale': [26.09, -80.12],
  'port everglades': [26.09, -80.12],
  'castaway cay': [26.08, -77.54],
  'lookout cay': [24.63, -76.16],
  'nassau': [25.08, -77.35],
  'cozumel': [20.51, -86.95],
  'progreso': [21.28, -89.67],
  'grand cayman': [19.30, -81.38],
  'george town': [19.30, -81.38],
  'falmouth': [18.49, -77.66],
  'tortola': [18.42, -64.62],
  'st. thomas': [18.34, -64.93],
  'san juan': [18.47, -66.11],
  'galveston': [29.31, -94.79],
  'san diego': [32.72, -117.17],
  'ensenada': [31.86, -116.62],
  'cabo san lucas': [22.89, -109.91],
  'puerto vallarta': [20.65, -105.23],
  'vancouver': [49.29, -123.11],
  'juneau': [58.30, -134.42],
  'skagway': [59.45, -135.32],
  'ketchikan': [55.34, -131.65],
  'dawes glacier': [57.48, -132.78],
  'barcelona': [41.35, 2.17],
  'naples': [40.84, 14.26],
  'civitavecchia': [42.09, 11.79],
  'rome': [42.09, 11.79],
  'livorno': [43.55, 10.30],
  'florence': [43.55, 10.30],
  'villefranche': [43.70, 7.31],
  'southampton': [50.90, -1.40],
  'singapore': [1.27, 103.86],
  'marina bay': [1.27, 103.86],
  'langkawi': [6.35, 99.80]
};

let dailyFeed = typeof FALLBACK_DAILY_FEED !== 'undefined' ? FALLBACK_DAILY_FEED : { ships: {} };
let allSailings2027 = [];
let schedLimit = 60;
let selectedSlug = 'wish';
let adPreviewOn = SITE_CONFIG?.adsense?.previewPlaceholders ?? true;

let map = null;
let markerLayer = null;
let routeLayer = null;

function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
    });
  } catch {
    return iso || 'Daily snapshot';
  }
}

function findPortCoords(label) {
  const lower = String(label || '').toLowerCase();
  for (const [k, coords] of Object.entries(PORT_COORDS)) {
    if (lower.includes(k)) return coords;
  }
  return null;
}

function calcDistanceNM(lat1, lng1, lat2, lng2) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 3440.065;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Find the ship's most relevant real published 2027 sailing (current or next upcoming)
function findCurrentOrNextSailing(shipName) {
  if (!allSailings2027.length) return null;
  const today = getTodayISO();
  const shipSailings = allSailings2027.filter(s => s.ship === shipName);
  return shipSailings.find(s => s.sailDate >= today) || shipSailings[0] || null;
}

/* ---------- Daily Feed & 2027 Schedule Loaders ---------- */
async function loadDailyFeed() {
  try {
    const res = await fetch(`${SITE_CONFIG.dailyFeed.url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.ships) dailyFeed = json;
  } catch { /* fallback stays active offline */ }
  renderAll(false);
}

async function loadSailings2027() {
  try {
    const res = await fetch('data/sailings-2027.json');
    if (!res.ok) return;
    allSailings2027 = await res.json();

    const shipSel = document.getElementById('schedShipSelect');
    const portSel = document.getElementById('schedPortSelect');
    if (shipSel) {
      const ships = [...new Set(allSailings2027.map(s => s.ship))];
      shipSel.innerHTML = `<option value="All">All 9 Ships</option>` + ships.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join('');
    }
    if (portSel) {
      const ports = [...new Set(allSailings2027.map(s => s.homeport))].sort();
      portSel.innerHTML = `<option value="All">All Departure Ports</option>` + ports.map(p => `<option value="${escapeHTML(p)}">${escapeHTML(p)}</option>`).join('');
    }
    renderSchedule();
    renderSelectedPanel();
  } catch { /* ignore if unavailable */ }
}

/* ---------- Map ---------- */
function initMap() {
  if (typeof L === 'undefined' || map) return;
  map = L.map('fleetLeafletMap', {
    center: [24, -40],
    zoom: 2,
    minZoom: 2,
    maxZoom: 14,
    worldCopyJump: true
  });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
}

function zoomToAllShips() {
  if (!map) return;
  routeLayer.clearLayers();
  const pts = FLEET_DIRECTORY.map(s => {
    const l = dailyFeed.ships?.[s.slug];
    return l && Number.isFinite(l.lat) && Number.isFinite(l.lng) ? [l.lat, l.lng] : null;
  }).filter(Boolean);
  if (pts.length) map.flyToBounds(L.latLngBounds(pts).pad(0.18), { maxZoom: 4, duration: 0.9 });
}

function renderMarkers() {
  if (!map || !markerLayer) return;
  markerLayer.clearLayers();
  FLEET_DIRECTORY.forEach(ship => {
    const live = dailyFeed.ships?.[ship.slug];
    if (!live || !Number.isFinite(live.lat) || !Number.isFinite(live.lng)) return;
    const dotColor = live.currentStatus === 'At Sea' ? '#2DD4BF' : (live.currentStatus === 'Embarkation Day' ? '#F4C45E' : '#4ADE80');
    const isActive = ship.slug === selectedSlug;
    L.marker([live.lat, live.lng], {
      icon: L.divIcon({
        className: 'ship-div-icon',
        html: `<div class="ship-marker-badge ${isActive ? 'active' : ''}">
          <span class="ship-marker-dot" style="background:${dotColor};"></span>
          <span>${escapeHTML(ship.name.replace('Disney ', ''))}</span>
        </div>`,
        iconSize: [0, 0]
      }),
      zIndexOffset: isActive ? 500 : 100
    })
      .on('click', () => selectShip(ship.slug, true))
      .addTo(markerLayer);
  });
}

function drawShipRoute(slug, zoom = true) {
  if (!map || !routeLayer) return;
  routeLayer.clearLayers();
  const ship = FLEET_DIRECTORY.find(s => s.slug === slug);
  const live = dailyFeed.ships?.[slug];
  if (!ship || !live || !Number.isFinite(live.lat) || !Number.isFinite(live.lng)) return;

  const start = [live.lat, live.lng];
  const isLiveAIS = dailyFeed.sourceMode === 'live-api';
  const boundPts = [start];

  if (!isLiveAIS) {
    // Sample mode shows full water-routed past trail & upcoming route
    const pastStops = Array.isArray(live.pastStops) ? live.pastStops : [];
    const pastTrail = Array.isArray(live.pastRoute) && live.pastRoute.length > 1
      ? live.pastRoute
      : (pastStops.length ? [...pastStops.map(p => [p.lat, p.lng]), start] : []);

    if (pastTrail.length > 1) {
      pastTrail.forEach(p => boundPts.push(p));
      L.polyline(pastTrail, { color: '#177886', weight: 3, opacity: 0.85 }).addTo(routeLayer);
    }
    pastStops.forEach(stop => {
      L.circleMarker([stop.lat, stop.lng], {
        radius: 5.5, color: '#fff', weight: 2, fillColor: '#177886', fillOpacity: 1
      }).bindTooltip(`<strong>Visited:</strong> ${escapeHTML(stop.name)}`, { direction: 'top', offset: [0, -6] }).addTo(routeLayer);
    });

    if (typeof live.nextLat === 'number' && typeof live.nextLng === 'number') {
      const end = [live.nextLat, live.nextLng];
      const nextTrail = Array.isArray(live.nextRoute) && live.nextRoute.length > 1 ? live.nextRoute : [start, end];
      nextTrail.forEach(p => boundPts.push(p));
      L.polyline(nextTrail, { color: '#C4933E', weight: 3.5, dashArray: '8, 7', className: 'leaflet-route-line' }).addTo(routeLayer);
      L.marker(end, {
        icon: L.divIcon({
          className: 'ship-div-icon',
          html: `<div class="dest-marker-dot" title="Next: ${escapeHTML(live.nextPort)}"></div>`,
          iconSize: [12, 12],
          iconAnchor: [6, 6]
        })
      }).bindTooltip(`<strong>Next Port:</strong> ${escapeHTML(live.nextPort)}`, { direction: 'top', offset: [0, -8] }).addTo(routeLayer);
    }
  } else {
    // In live AIS mode, draw a subtle pulse ring at the real GPS coordinate
    L.circleMarker(start, {
      radius: 14, color: '#C4933E', weight: 2, fillColor: '#C4933E', fillOpacity: 0.16
    }).addTo(routeLayer);
  }

  if (zoom) {
    if (boundPts.length > 1) {
      map.flyToBounds(L.latLngBounds(boundPts).pad(0.32), { maxZoom: 10, padding: [50, 50], duration: 0.9 });
    } else {
      map.flyTo(start, 7, { duration: 0.9 });
    }
  }
}

function zoomToPort(portLabel) {
  if (!map || !routeLayer) return;
  const live = dailyFeed.ships?.[selectedSlug];
  if (!live) return;
  const coords = findPortCoords(portLabel);
  if (!coords) {
    map.flyTo([live.lat, live.lng], 7, { duration: 0.8 });
    return;
  }
  const start = [live.lat, live.lng];
  routeLayer.clearLayers();
  L.polyline([start, coords], {
    color: '#C4933E', weight: 3.5, dashArray: '8, 7', className: 'leaflet-route-line'
  }).addTo(routeLayer);
  L.marker(coords, {
    icon: L.divIcon({
      className: 'ship-div-icon',
      html: `<div class="dest-marker-dot"></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    })
  }).bindTooltip(`<strong>Stop:</strong> ${escapeHTML(portLabel)}`, { permanent: true, direction: 'top', offset: [0, -8] }).addTo(routeLayer);
  map.flyToBounds(L.latLngBounds([start, coords]).pad(0.45), { maxZoom: 10, padding: [55, 55], duration: 0.9 });
  document.getElementById('fleetLeafletMap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function selectShip(slug, zoom = true) {
  selectedSlug = slug;
  renderMarkers();
  renderSelectedPanel();
  renderFleetCards();
  drawShipRoute(slug, zoom);
}

/* ---------- Panels & Cards ---------- */
function renderSelectedPanel() {
  const ship = FLEET_DIRECTORY.find(s => s.slug === selectedSlug) || FLEET_DIRECTORY[0];
  const live = dailyFeed.ships?.[ship.slug] || {};
  const isLive = dailyFeed.sourceMode === 'live-api';
  const imo = SHIP_IMOS[ship.slug] || '';
  const hasDest = !isLive && typeof live.nextLat === 'number' && typeof live.nextLng === 'number';
  const distNM = hasDest ? Math.round(calcDistanceNM(live.lat, live.lng, live.nextLat, live.nextLng)) : null;

  document.getElementById('mapTitle').textContent = `${ship.name} — Live Tracker`;
  document.getElementById('mapSelectedHint').innerHTML = `
    <strong style="color:var(--navy);">${escapeHTML(live.currentStatus || 'Scheduled')}</strong> ·
    ${Number.isFinite(live.lat) ? `${live.lat.toFixed(3)}°, ${live.lng.toFixed(3)}°` : 'Coords pending'} ·
    ${live.speedKnots > 0 ? `${live.speedKnots} kn ${escapeHTML(live.heading || '')}` : escapeHTML(live.heading || 'Docked')}
  `;

  const upcomingSailing = findCurrentOrNextSailing(ship.name);
  const nextSailingHTML = upcomingSailing
    ? `<div style="margin-top:8px;font-size:0.81rem;color:var(--ink-muted);">
        <strong>Next Published 2027 Sailing:</strong> ${escapeHTML(upcomingSailing.sailDate)} (${upcomingSailing.nights}n from ${escapeHTML(upcomingSailing.homeport)}) — ${escapeHTML(upcomingSailing.itineraryType)}: ${escapeHTML(upcomingSailing.ports)}
      </div>`
    : '';

  // Day-by-day strip (sample voyage days when not in live mode; shows clickable future stops)
  const tripDays = !isLive && Array.isArray(live.currentTripDays) ? live.currentTripDays : [];
  const daysHTML = tripDays.length
    ? `<div class="trip-days-wrap">
        <div class="trip-days-label">Voyage Timeline (past days greyed out · click an upcoming day to zoom)</div>
        <div class="trip-days-grid">
          ${tripDays.map(d => {
            const badge = d.status === 'done' ? '✓ Done' : (d.status === 'current' ? '● Today' : 'View →');
            return `<div class="trip-day-pill ${d.status}" data-zoom-port="${escapeHTML(d.port)}" data-status="${d.status}">
              <div class="trip-day-pill-top"><span>${escapeHTML(d.date)}</span><span class="day-status-tag">${badge}</span></div>
              <div class="day-port">${escapeHTML(d.port)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>`
    : '';

  const panel = document.getElementById('selectedShipPanel');
  panel.innerHTML = `
    <div class="route-summary-bar">
      <div>
        <div style="font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--teal);">
          ${isLive ? 'Live AIS Position Active' : 'Sample Voyage Snapshot'} · ${escapeHTML(ship.name)}
        </div>
        <div class="route-leg" style="margin-top:3px;flex-wrap:wrap;">
          <span>${isLive ? `Live GPS: ${live.lat.toFixed(3)}°, ${live.lng.toFixed(3)}°` : escapeHTML(live.currentLocation || ship.homeport)}</span>
          ${distNM !== null ? `<span style="color:var(--gold);">→</span><span>${escapeHTML(live.nextPort)} (${distNM.toLocaleString('en-US')} nm)</span>` : ''}
        </div>
        ${nextSailingHTML}
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <a href="https://www.vesselfinder.com/?imo=${imo}" target="_blank" rel="noopener" class="btn-primary" style="height:36px;padding:0 14px;font-size:0.8rem;display:inline-flex;align-items:center;text-decoration:none;">Live Port History on VesselFinder ↗</a>
      </div>
    </div>
    ${daysHTML}`;

  panel.querySelectorAll('[data-status="upcoming"]').forEach(el => {
    el.addEventListener('click', () => {
      panel.querySelectorAll('.trip-day-pill').forEach(p => p.classList.remove('focused'));
      el.classList.add('focused');
      zoomToPort(el.dataset.zoomPort);
    });
  });
}

function renderFleetCards() {
  const isLive = dailyFeed.sourceMode === 'live-api';
  document.getElementById('fleetGrid').innerHTML = FLEET_DIRECTORY.map(ship => {
    const live = dailyFeed.ships?.[ship.slug] || {};
    const statusCls = live.currentStatus === 'At Sea' ? 'sea' : (live.currentStatus === 'Embarkation Day' ? 'embark' : 'port');
    const isSelected = ship.slug === selectedSlug;
    const imo = SHIP_IMOS[ship.slug] || '';

    return `
      <article class="fleet-card ${isSelected ? 'highlighted' : ''}" data-ship-card="${ship.slug}" style="cursor:pointer;">
        <img src="${ship.image}" alt="${escapeHTML(ship.name)}" />
        <div class="fleet-card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="fleet-status-pill ${statusCls}">${escapeHTML(live.currentStatus || 'Scheduled')}</span>
            <span style="font-size:0.72rem;color:var(--ink-muted);">IMO ${imo}</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.35rem;line-height:1.1;">${escapeHTML(ship.name)}</h4>
          <div class="fleet-meta-line">${escapeHTML(ship.shipClass)} · ${escapeHTML(ship.guests)} guests</div>
          <div style="font-size:0.8rem;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:8px;margin-top:4px;">
            <div><strong>${isLive ? 'GPS:' : 'Location:'}</strong> ${isLive && Number.isFinite(live.lat) ? `${live.lat.toFixed(3)}°, ${live.lng.toFixed(3)}°` : escapeHTML(live.currentLocation || ship.homeport)}</div>
            <div style="color:var(--ink-muted);margin-top:2px;">
              ${live.speedKnots > 0 ? `Speed: ${live.speedKnots} kn (${escapeHTML(live.heading || '')})` : `Status: ${escapeHTML(live.heading || 'Docked')}`}
            </div>
          </div>
          <div style="margin-top:auto;padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <a href="https://www.vesselfinder.com/?imo=${imo}" target="_blank" rel="noopener" class="btn-secondary" style="height:32px;padding:0 10px;font-size:0.73rem;display:inline-flex;align-items:center;text-decoration:none;">VesselFinder ↗</a>
            <button type="button" class="btn-primary" style="height:32px;padding:0 12px;font-size:0.76rem;" data-focus-ship="${ship.slug}">Zoom Map</button>
          </div>
        </div>
      </article>`;
  }).join('');

  document.getElementById('fleetGrid').querySelectorAll('[data-ship-card]').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      selectShip(card.dataset.shipCard, true);
      document.getElementById('mapSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ---------- 2027 Schedule Table ---------- */
function renderSchedule() {
  const tbody = document.getElementById('fullScheduleBody');
  const countEl = document.getElementById('fullScheduleCount');
  const moreBtn = document.getElementById('schedShowMoreBtn');
  if (!tbody || !allSailings2027.length) return;

  const q = (document.getElementById('schedSearchInput')?.value || '').trim().toLowerCase();
  const ship = document.getElementById('schedShipSelect')?.value || 'All';
  const port = document.getElementById('schedPortSelect')?.value || 'All';

  const filtered = allSailings2027.filter(s => {
    if (ship !== 'All' && s.ship !== ship) return false;
    if (port !== 'All' && s.homeport !== port) return false;
    if (q) {
      const hay = `${s.ship} ${s.homeport} ${s.itineraryType} ${s.ports} ${s.tag || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  countEl.textContent = `Showing ${Math.min(schedLimit, filtered.length)} of ${filtered.length} sailings`;
  moreBtn.classList.toggle('hidden', filtered.length <= schedLimit);

  tbody.innerHTML = filtered.slice(0, schedLimit).map(s => `
    <tr>
      <td style="white-space:nowrap;font-weight:600;color:var(--navy);">${escapeHTML(s.sailDate)}</td>
      <td style="white-space:nowrap;">${escapeHTML(s.ship)}</td>
      <td>${s.nights}n</td>
      <td style="white-space:nowrap;">${escapeHTML(s.homeport)}</td>
      <td>
        <strong>${escapeHTML(s.itineraryType)}</strong> — ${escapeHTML(s.ports)}
        ${s.tag ? `<span class="dock-tag" style="margin-left:6px;background:var(--gold-light);color:#6B4E16;">${escapeHTML(s.tag)}</span>` : ''}
      </td>
    </tr>`).join('');
}

/* ---------- AdSense & Compliance ---------- */
function renderAdSlot(containerId, slotKey, sizeHint) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const cfg = SITE_CONFIG?.adsense;
  if (cfg?.enabled && cfg.publisherId && !cfg.publisherId.includes('XXXX')) {
    el.innerHTML = `<div class="ad-slot-frame" style="background:transparent;border:none;padding:0;">
      <div class="ad-slot-label">Advertisement</div>
      <ins class="adsbygoogle" style="display:block;width:100%;" data-ad-client="${escapeHTML(cfg.publisherId)}" data-ad-slot="${escapeHTML(cfg.slots?.[slotKey] || '')}" data-ad-format="auto" data-full-width-responsive="true"></ins>
    </div>`;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
    return;
  }
  el.innerHTML = adPreviewOn
    ? `<div class="ad-slot-frame"><div class="ad-slot-label">Advertisement · Google AdSense Slot</div><div class="ad-slot-copy"><strong>${escapeHTML(sizeHint)}</strong> · Configure in <code>config.js</code></div></div>`
    : '';
}

function openPolicyModal(type) {
  const pages = {
    about: {
      title: 'About & Live Data',
      html: `<p><strong>Pixie &amp; Port</strong> is a free, independent live fleet tracker for Disney Cruise Line ships.</p><p>Ship positions refresh daily via GitHub Actions using VesselAPI AIS data (by IMO number). Sailing dates are compiled from Disney's published 2027 schedules.</p><p>Not affiliated with or endorsed by The Walt Disney Company.</p>`
    },
    privacy: {
      title: 'Privacy & Cookies',
      html: `<p><em>Last updated: ${escapeHTML(SITE_CONFIG.lastPolicyUpdate)}</em></p><p>This site may display ads served by <strong>Google AdSense</strong>. Third-party vendors, including Google, use cookies to serve ads based on prior visits to this website or other websites. Opt out anytime at <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ads Settings</a>.</p>`
    },
    terms: {
      title: 'Terms & Disclaimer',
      html: `<p>All AIS positions and published 2027 schedules are provided for informational purposes only and may lag or change without notice.</p>`
    },
    contact: {
      title: 'Contact',
      html: `<p>Questions or corrections? Email <strong>${escapeHTML(SITE_CONFIG.contactEmail)}</strong>.</p>`
    }
  };
  const p = pages[type] || pages.about;
  document.getElementById('policyTitle').textContent = p.title;
  document.getElementById('policyBody').innerHTML = p.html;
  document.getElementById('overlay').classList.add('open');
  document.getElementById('policyModal').classList.add('open');
}

function renderAll(zoom = false) {
  const isLive = dailyFeed.sourceMode === 'live-api';
  document.getElementById('feedStatusBadge').innerHTML = `
    <span class="feed-dot ${isLive ? 'live' : ''}"></span>
    <span>${isLive ? 'Live AIS Feed' : 'Sample Snapshot'} · Updated ${escapeHTML(formatTime(dailyFeed.lastUpdated))}</span>
  `;
  renderMarkers();
  drawShipRoute(selectedSlug, zoom);
  renderSelectedPanel();
  renderFleetCards();
  renderAdSlot('adSlotTop', 'topLeaderboard', 'Responsive Leaderboard · 728×90');
  renderAdSlot('adSlotFooter', 'fleetFooter', 'Responsive Display Unit');
  document.getElementById('toggleAdPreviewBtn').textContent = `Ad Preview Slots: ${adPreviewOn ? 'On' : 'Off'}`;
}

/* ---------- Events ---------- */
function bindEvents() {
  document.getElementById('zoomAllBtn').addEventListener('click', zoomToAllShips);
  document.getElementById('zoomOutInlineBtn').addEventListener('click', zoomToAllShips);
  document.getElementById('refreshFeedBtn').addEventListener('click', loadDailyFeed);
  document.getElementById('schedSearchInput').addEventListener('input', () => { schedLimit = 60; renderSchedule(); });
  document.getElementById('schedShipSelect').addEventListener('change', () => { schedLimit = 60; renderSchedule(); });
  document.getElementById('schedPortSelect').addEventListener('change', () => { schedLimit = 60; renderSchedule(); });
  document.getElementById('schedShowMoreBtn').addEventListener('click', () => { schedLimit += 100; renderSchedule(); });

  document.getElementById('toggleAdPreviewBtn').addEventListener('click', () => {
    adPreviewOn = !adPreviewOn;
    renderAll(false);
  });

  document.querySelectorAll('[data-policy]').forEach(b => b.addEventListener('click', () => openPolicyModal(b.dataset.policy)));
  document.getElementById('closePolicyBtn').addEventListener('click', () => {
    document.getElementById('overlay').classList.remove('open');
    document.getElementById('policyModal').classList.remove('open');
  });
  document.getElementById('overlay').addEventListener('click', () => {
    document.getElementById('overlay').classList.remove('open');
    document.getElementById('policyModal').classList.remove('open');
  });

  if (!localStorage.getItem('pixie_port_cookie')) {
    document.getElementById('cookieBanner').classList.remove('hidden');
  }
  ['cookieAcceptBtn', 'cookieEssentialBtn'].forEach(id => {
    document.getElementById(id).addEventListener('click', () => {
      localStorage.setItem('pixie_port_cookie', id);
      document.getElementById('cookieBanner').classList.add('hidden');
    });
  });
}

initMap();
bindEvents();
renderAll(false);
loadDailyFeed();
loadSailings2027();
