// Pixie & Port — Interactive Application Logic
// Supports all 8 Disney Cruise Line ships, daily-feed.json snapshots, AdSense-ready slots & compliance pages.

const STORAGE_KEY = 'pixie_port_state_v1';

const DEFAULT_CHECKLIST = [
  { id: 'chk-passport', text: 'Verify passports / citizenship documents for every guest (check 6-month rule for Europe/Alaska/Singapore).' },
  { id: 'chk-flight', text: 'Book outbound flight arriving comfortably ahead of all-aboard (ideally the day before; 2 days early for Europe/Asia).' },
  { id: 'chk-hotel', text: 'Reserve pre-cruise hotel near the port or airport if arriving a day early.' },
  { id: 'chk-transfer', text: 'Confirm airport-to-port transportation (Disney Ground, private car, rideshare, MRT, or SkyTrain).' },
  { id: 'chk-excursions', text: 'Save port excursions & reserve Palo Brunch / cabanas when your online booking window opens.' },
  { id: 'chk-checkin', text: 'Complete Online Check-In & choose your Port Arrival Time (usually 30 days before sailing).' },
  { id: 'chk-app', text: 'Download the Disney Cruise Line Navigator app before heading to the terminal.' },
  { id: 'chk-daybag', text: 'Pack swimsuits, meds, and passports in your carry-on (checked luggage arrives late afternoon).' }
];

const defaultState = {
  view: 'browse', // 'browse' | 'fleet' | 'workspace'
  workspaceMode: 'setup', // 'setup' | 'planner'
  setupFilters: { shipSlug: 'All', timeframe: 'All', length: 'All' },
  activeTab: 'itinerary', // 'itinerary' | 'flights' | 'tips'
  originAirport: 'ORD',
  travelers: 4,
  filters: { region: 'All', length: 'All', ship: 'All', dateFrom: '', dateTo: '' },
  activeCruiseId: CRUISES[0].id,
  selectedShipSlug: 'wish',
  selectedOutboundByCruise: {},
  selectedReturnByCruise: {},
  savedActivities: {},
  customActivities: {},
  customFlights: {},
  checklist: {},
  compareIds: [],
  openStops: {},
  activityCategory: 'All',
  adPreviewOn: SITE_CONFIG?.adsense?.previewPlaceholders ?? true,
  cookieChoice: null
};

let state = loadState();
let dailyFeed = typeof FALLBACK_DAILY_FEED !== 'undefined' ? FALLBACK_DAILY_FEED : { ships: {}, cruisePrices: {} };
let allSailings2027 = [];
let schedLimit = 60;

async function loadSailings2027() {
  try {
    const res = await fetch('data/sailings-2027.json');
    if (!res.ok) return;
    allSailings2027 = await res.json();
    const portSel = document.getElementById('schedPortSelect');
    const shipSel = document.getElementById('schedShipSelect');
    if (portSel) {
      const ports = [...new Set(allSailings2027.map(s => s.homeport))].sort();
      portSel.innerHTML = `<option value="All">All Departure Ports</option>` + ports.map(p => `<option value="${escapeHTML(p)}">${escapeHTML(p)}</option>`).join('');
    }
    if (shipSel) {
      const ships = [...new Set(allSailings2027.map(s => s.ship))];
      shipSel.innerHTML = `<option value="All">All 9 Ships</option>` + ships.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join('');
    }
    renderFullSchedule2027();
  } catch { /* ignore when opened via file:// */ }
}

function renderFullSchedule2027() {
  const tbody = document.getElementById('fullScheduleBody');
  const countEl = document.getElementById('fullScheduleCount');
  const moreBtn = document.getElementById('schedShowMoreBtn');
  if (!tbody || !allSailings2027.length) return;

  const q = (document.getElementById('schedSearchInput')?.value || '').trim().toLowerCase();
  const port = document.getElementById('schedPortSelect')?.value || 'All';
  const ship = document.getElementById('schedShipSelect')?.value || 'All';
  const dFrom = state.filters.dateFrom || '';
  const dTo = state.filters.dateTo || '';

  const filtered = allSailings2027.filter(s => {
    if (port !== 'All' && s.homeport !== port) return false;
    if (ship !== 'All' && s.ship !== ship) return false;
    if (dFrom && s.sailDate < dFrom) return false;
    if (dTo && s.sailDate > dTo) return false;
    if (q) {
      const hay = `${s.ship} ${s.homeport} ${s.itineraryType} ${s.ports} ${s.tag || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (countEl) countEl.textContent = `Showing ${Math.min(schedLimit, filtered.length)} of ${filtered.length} sailings`;
  if (moreBtn) moreBtn.classList.toggle('hidden', filtered.length <= schedLimit);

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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('compass_castle_state_v2') || localStorage.getItem('compass_castle_state_v1');
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      filters: { ...defaultState.filters, ...(parsed.filters || {}) }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore storage quota errors */ }
}

function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtUSD(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

/* ---------- Daily Feed Integration ---------- */
async function loadDailyFeed() {
  if (!SITE_CONFIG?.dailyFeed?.enableAutoFetch) return;
  try {
    const res = await fetch(`${SITE_CONFIG.dailyFeed.url}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const json = await res.json();
    if (json && json.ships && json.cruisePrices) {
      dailyFeed = json;
      renderAll();
    }
  } catch {
    // Expected when opened offline via file:// — FALLBACK_DAILY_FEED is already active
  }
}

function getEffectiveCruisePrice(cruise) {
  const entry = dailyFeed.cruisePrices?.[cruise.id];
  if (entry && typeof entry.pricePerPerson === 'number') {
    return {
      price: entry.pricePerPerson,
      delta: Number(entry.deltaYesterday || 0),
      low30d: entry.low30d ?? entry.pricePerPerson
    };
  }
  return { price: cruise.pricePerPerson, delta: 0, low30d: cruise.pricePerPerson };
}

function renderDeltaPill(delta) {
  if (delta < 0) return `<span class="price-delta down">↓ ${fmtUSD(Math.abs(delta))}</span>`;
  if (delta > 0) return `<span class="price-delta up">↑ ${fmtUSD(delta)}</span>`;
  return `<span class="price-delta flat">— 24h</span>`;
}

function formatUpdatedLabel(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  } catch {
    return iso || 'Daily snapshot';
  }
}

/* ---------- Google AdSense Ready Slot Renderer ---------- */
let adSenseScriptLoaded = false;

function ensureAdSenseScript() {
  if (adSenseScriptLoaded || !SITE_CONFIG?.adsense?.enabled) return;
  const pubId = SITE_CONFIG.adsense.publisherId;
  if (!pubId || pubId.includes('XXXX')) return;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
  document.head.appendChild(s);
  adSenseScriptLoaded = true;
}

function renderAdSlot(containerId, slotKey, shape = 'banner', sizeHint = 'Responsive Leaderboard · 728×90') {
  const el = document.getElementById(containerId);
  if (!el) return;
  const cfg = SITE_CONFIG?.adsense;

  if (cfg?.enabled && cfg.publisherId && !cfg.publisherId.includes('XXXX')) {
    ensureAdSenseScript();
    const slotId = cfg.slots?.[slotKey] || '';
    el.innerHTML = `
      <div class="ad-slot-frame ${shape === 'rect' ? 'rect' : ''}" style="background:transparent;border:none;padding:0;">
        <div class="ad-slot-label">Advertisement</div>
        <ins class="adsbygoogle"
          style="display:block;width:100%;"
          data-ad-client="${escapeHTML(cfg.publisherId)}"
          data-ad-slot="${escapeHTML(slotId)}"
          data-ad-format="auto"
          data-full-width-responsive="true"></ins>
      </div>`;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* ignore */ }
    return;
  }

  if (state.adPreviewOn) {
    el.innerHTML = `
      <div class="ad-slot-frame ${shape === 'rect' ? 'rect' : ''}">
        <div class="ad-slot-label">Advertisement · Google AdSense Slot</div>
        <div class="ad-slot-copy"><strong>${escapeHTML(sizeHint)}</strong><br>Paste your <code>ca-pub-...</code> ID in <code>config.js</code> once approved.</div>
      </div>`;
  } else {
    el.innerHTML = '';
  }
}

/* ---------- Core Helpers ---------- */
function getActiveCruise() {
  return CRUISES.find(c => c.id === state.activeCruiseId) || CRUISES[0];
}

function getMergedFlights(cruise) {
  const base = getFlightsForCruise(cruise, state.originAirport);
  const custom = state.customFlights[cruise.id] || { outbound: [], returns: [] };
  const customOut = custom.outbound.map(f => ({ ...f, eval: evaluateOutboundFlight(f, cruise) }));
  const customRet = custom.returns.map(f => ({ ...f, eval: evaluateReturnFlight(f, cruise) }));
  return {
    outbound: [...customOut, ...base.outbound],
    returns: [...customRet, ...base.returns]
  };
}

function getSelectedFlights(cruise) {
  const merged = getMergedFlights(cruise);
  const outId = state.selectedOutboundByCruise[cruise.id];
  const retId = state.selectedReturnByCruise[cruise.id];
  return {
    outbound: merged.outbound.find(f => f.id === outId) || null,
    returns: merged.returns.find(f => f.id === retId) || null
  };
}

function getSavedActivitiesList(cruiseId) {
  const byDay = state.savedActivities[cruiseId] || {};
  const list = [];
  Object.entries(byDay).forEach(([day, items]) => {
    Object.entries(items).forEach(([actId, obj]) => {
      list.push({ day: Number(day), actId, ...obj });
    });
  });
  return list.sort((a, b) => a.day - b.day);
}

function getTripTotals(cruise) {
  const { outbound, returns } = getSelectedFlights(cruise);
  const saved = getSavedActivitiesList(cruise.id);
  const { price: cruiseEach } = getEffectiveCruisePrice(cruise);
  const cruiseTotal = cruiseEach * state.travelers;
  const flightPerPerson = (outbound ? outbound.price : 0) + (returns ? returns.price : 0);
  const flightsTotal = flightPerPerson * state.travelers;
  const activitiesPerPerson = saved.reduce((sum, a) => sum + (Number(a.pricePerPerson) || 0), 0);
  const activitiesTotal = activitiesPerPerson * state.travelers;
  return {
    cruiseTotal,
    flightsTotal,
    activitiesTotal,
    grandTotal: cruiseTotal + flightsTotal + activitiesTotal,
    savedCount: saved.length,
    flightCount: (outbound ? 1 : 0) + (returns ? 1 : 0)
  };
}

/* ---------- Initialize Controls ---------- */
function initSelectors() {
  const originSel = document.getElementById('originSelect');
  originSel.innerHTML = ORIGIN_AIRPORTS.map(
    a => `<option value="${a.code}">${a.city} (${a.code})</option>`
  ).join('');
  originSel.value = state.originAirport;

  const shipSel = document.getElementById('shipSelect');
  shipSel.innerHTML = `<option value="All">All 8 Ships</option>` +
    FLEET_DIRECTORY.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
  shipSel.value = state.filters.ship;

  const alertShipSel = document.getElementById('alertShipSelect');
  if (alertShipSel) {
    alertShipSel.innerHTML = FLEET_DIRECTORY.map(s => `<option value="${s.slug}">${s.name}</option>`).join('');
  }

  document.getElementById('regionSelect').value = state.filters.region;
  document.getElementById('lengthSelect').value = state.filters.length;
  document.getElementById('dateFromInput').value = state.filters.dateFrom || '';
  document.getElementById('dateToInput').value = state.filters.dateTo || '';
}

function bindEvents() {
  document.getElementById('originSelect').addEventListener('change', e => {
    state.originAirport = e.target.value;
    saveState();
    renderAll();
  });

  ['regionSelect', 'lengthSelect', 'shipSelect'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      state.filters.region = document.getElementById('regionSelect').value;
      state.filters.length = document.getElementById('lengthSelect').value;
      state.filters.ship = document.getElementById('shipSelect').value;
      saveState();
      renderBrowseGrid();
    });
  });

  ['dateFromInput', 'dateToInput'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      state.filters.dateFrom = document.getElementById('dateFromInput').value;
      state.filters.dateTo = document.getElementById('dateToInput').value;
      saveState();
      renderBrowseGrid();
      renderFullSchedule2027();
    });
  });

  document.getElementById('schedSearchInput')?.addEventListener('input', () => { schedLimit = 60; renderFullSchedule2027(); });
  document.getElementById('schedPortSelect')?.addEventListener('change', () => { schedLimit = 60; renderFullSchedule2027(); });
  document.getElementById('schedShipSelect')?.addEventListener('change', () => { schedLimit = 60; renderFullSchedule2027(); });
  document.getElementById('schedShowMoreBtn')?.addEventListener('click', () => { schedLimit += 100; renderFullSchedule2027(); });

  document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    state.filters = { region: 'All', length: 'All', ship: 'All', dateFrom: '', dateTo: '' };
    document.getElementById('regionSelect').value = 'All';
    document.getElementById('lengthSelect').value = 'All';
    document.getElementById('shipSelect').value = 'All';
    document.getElementById('dateFromInput').value = '';
    document.getElementById('dateToInput').value = '';
    saveState();
    renderBrowseGrid();
  });

  document.getElementById('homeBrandBtn').addEventListener('click', () => switchView('browse'));
  document.getElementById('navBrowseBtn').addEventListener('click', () => switchView('browse'));
  document.getElementById('backToBrowseBtn').addEventListener('click', () => switchView('browse'));
  document.getElementById('navFleetBtn').addEventListener('click', () => switchView('fleet'));
  document.getElementById('openFleetFromBrowseBtn').addEventListener('click', () => switchView('fleet'));
  document.getElementById('navWorkspaceBtn').addEventListener('click', () => {
    state.workspaceMode = 'setup';
    switchView('workspace');
  });
  document.getElementById('jumpActiveBtn').addEventListener('click', () => {
    state.workspaceMode = 'setup';
    switchView('workspace');
  });

  document.getElementById('refreshFeedBtn').addEventListener('click', async () => {
    await loadDailyFeed();
    renderFleetView();
  });

  document.getElementById('guestMinus').addEventListener('click', () => {
    if (state.travelers > 1) {
      state.travelers--;
      saveState();
      renderAll();
    }
  });
  document.getElementById('guestPlus').addEventListener('click', () => {
    if (state.travelers < 10) {
      state.travelers++;
      saveState();
      renderAll();
    }
  });

  document.querySelectorAll('.ws-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      saveState();
      renderWorkspace();
    });
  });

  document.getElementById('openDrawerBtn').addEventListener('click', openDrawer);
  document.getElementById('closeDrawerBtn').addEventListener('click', closeOverlays);
  document.getElementById('overlay').addEventListener('click', closeOverlays);
  document.getElementById('copyPlanBtn').addEventListener('click', () => {
    const cruise = getActiveCruise();
    const { outbound, returns } = getSelectedFlights(cruise);
    const saved = getSavedActivitiesList(cruise.id);
    const totals = getTripTotals(cruise);
    const lines = [
      `Pixie & Port Trip Plan — ${cruise.title} (${cruise.ship})`,
      `Dates: ${cruise.dateLabel} · Guests: ${state.travelers}`,
      outbound ? `Outbound: ${outbound.airline} ${outbound.flightNum} (${formatShortDate(outbound.date)}, arr ${formatMinsTo12h(parseTimeToMins(outbound.arriveTime))}) — ${fmtUSD(outbound.price)}/ea` : 'Outbound: Not picked yet',
      returns ? `Return: ${returns.airline} ${returns.flightNum} (${formatShortDate(returns.date)}, dep ${formatMinsTo12h(parseTimeToMins(returns.departTime))}) — ${fmtUSD(returns.price)}/ea` : 'Return: Not picked yet',
      saved.length ? `Saved Stops:\n` + saved.map(s => `- Day ${s.day}: ${s.title}`).join('\n') : 'Saved Stops: None yet',
      `Estimated Grand Total: ${fmtUSD(totals.grandTotal)}`
    ];
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    const btn = document.getElementById('copyPlanBtn');
    const prev = btn.textContent;
    btn.textContent = '✓ Copied to Clipboard!';
    setTimeout(() => { btn.textContent = prev; }, 2000);
  });

  document.getElementById('priceAlertForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const shipSlug = document.getElementById('alertShipSelect').value;
    const email = document.getElementById('alertEmailInput').value.trim();
    if (!email) return;
    try {
      const alerts = JSON.parse(localStorage.getItem('pixie_port_alerts') || '[]');
      alerts.push({ shipSlug, email, savedAt: new Date().toISOString() });
      localStorage.setItem('pixie_port_alerts', JSON.stringify(alerts));
    } catch { /* ignore */ }
    const btn = e.target.querySelector('button[type="submit"]');
    btn.textContent = '✓ Saved!';
    document.getElementById('alertEmailInput').value = '';
    setTimeout(() => { btn.textContent = 'Notify Me'; }, 2500);
  });

  document.getElementById('printPlanBtn').addEventListener('click', () => {
    closeOverlays();
    if (state.view !== 'workspace') switchView('workspace');
    state.activeTab = 'itinerary';
    const cruise = getActiveCruise();
    cruise.itinerary.forEach(s => { state.openStops[`${cruise.id}_${s.day}`] = true; });
    renderWorkspace();
    setTimeout(() => window.print(), 150);
  });

  document.getElementById('resetTripBtn').addEventListener('click', () => {
    const cruise = getActiveCruise();
    delete state.selectedOutboundByCruise[cruise.id];
    delete state.selectedReturnByCruise[cruise.id];
    delete state.savedActivities[cruise.id];
    delete state.customActivities[cruise.id];
    delete state.checklist[cruise.id];
    saveState();
    renderAll();
  });

  document.getElementById('openCompareBtn').addEventListener('click', openCompareModal);
  document.getElementById('closeCompareBtn').addEventListener('click', closeOverlays);
  document.getElementById('closePolicyBtn').addEventListener('click', closeOverlays);
  document.getElementById('clearCompareBtn').addEventListener('click', () => {
    state.compareIds = [];
    saveState();
    renderBrowseGrid();
    renderCompareBar();
  });

  document.getElementById('toggleAdPreviewBtn').addEventListener('click', () => {
    state.adPreviewOn = !state.adPreviewOn;
    saveState();
    renderAll();
  });

  document.querySelectorAll('[data-policy]').forEach(btn => {
    btn.addEventListener('click', () => openPolicyModal(btn.dataset.policy));
  });

  document.getElementById('cookieAcceptBtn').addEventListener('click', () => {
    state.cookieChoice = 'accepted';
    saveState();
    updateCookieBanner();
  });
  document.getElementById('cookieEssentialBtn').addEventListener('click', () => {
    state.cookieChoice = 'essential';
    saveState();
    updateCookieBanner();
  });
}

function updateCookieBanner() {
  document.getElementById('cookieBanner').classList.toggle('hidden', !!state.cookieChoice);
}

function switchView(view) {
  state.view = view;
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function ensureDefaultOpenStops(cruise) {
  const anyOpen = cruise.itinerary.some(s => state.openStops[`${cruise.id}_${s.day}`]);
  if (!anyOpen && cruise.itinerary.length >= 2) {
    state.openStops[`${cruise.id}_${cruise.itinerary[1].day}`] = true;
  }
}

function openCruise(cruiseId, tab = 'itinerary') {
  state.activeCruiseId = cruiseId;
  state.activeTab = tab;
  state.workspaceMode = 'planner';
  state.view = 'workspace';
  ensureDefaultOpenStops(getActiveCruise());
  saveState();
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Browse Catalog ---------- */
function filterCruises() {
  return CRUISES.filter(c => {
    if (state.filters.region !== 'All' && c.region !== state.filters.region) return false;
    if (state.filters.ship !== 'All' && c.ship !== state.filters.ship) return false;
    if (state.filters.length === 'short' && c.nights > 4) return false;
    if (state.filters.length === 'mid' && (c.nights < 5 || c.nights > 6)) return false;
    if (state.filters.length === 'long' && c.nights < 7) return false;
    if (state.filters.dateFrom && c.returnDate < state.filters.dateFrom) return false;
    if (state.filters.dateTo && c.sailDate > state.filters.dateTo) return false;
    return true;
  });
}

function renderBrowseGrid() {
  const filtered = filterCruises();
  document.getElementById('resultsCount').textContent = `Showing ${filtered.length} of ${CRUISES.length} ships/sailings`;

  const isLive = dailyFeed.sourceMode === 'live-api';
  document.getElementById('dailyStatusPill').innerHTML = `
    <span class="feed-dot ${isLive ? 'live' : ''}"></span>
    <span>Daily Feed (${isLive ? 'Live API' : 'Sample Snapshot'}) · Updated ${escapeHTML(formatUpdatedLabel(dailyFeed.lastUpdated))}</span>
  `;

  const grid = document.getElementById('cruiseGrid');
  if (!filtered.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;background:#fff;border:1px solid var(--border);border-radius:16px;padding:36px;text-align:center;">
        <h3 style="font-family:var(--font-display);font-size:1.6rem;">No sailings match those filters</h3>
        <p style="color:var(--ink-muted);margin-top:6px;">Try clearing a filter to see all 8 Disney Cruise Line ships.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(cruise => {
    const flights = getFlightsForCruise(cruise, state.originAirport);
    const minOut = Math.min(...flights.outbound.map(f => f.price));
    const minRet = Math.min(...flights.returns.map(f => f.price));
    const isSelected = cruise.id === state.activeCruiseId;
    const isCompared = state.compareIds.includes(cruise.id);
    const { price, delta } = getEffectiveCruisePrice(cruise);
    const shipLoc = dailyFeed.ships?.[cruise.shipSlug];

    const stopNames = cruise.itinerary
      .filter(s => !s.isDebark && s.portId !== 'at-sea' && s.portId !== 'singapore-sea' && !s.portId.startsWith('embark-'))
      .map(s => PORT_GUIDES[s.portId]?.name.split(',')[0].split('/')[0].trim())
      .filter(Boolean);
    const routeText = stopNames.length ? `→ ${stopNames.join(' · ')}` : '→ Pure Onboard Resort Voyage';

    return `
      <article class="cruise-card ${isSelected ? 'selected-cruise' : ''}">
        <div class="card-media">
          <img src="${cruise.image}" alt="${escapeHTML(cruise.title)} on ${escapeHTML(cruise.ship)}" />
          <span class="card-badge">${escapeHTML(cruise.badge)}</span>
          <button type="button" class="card-compare ${isCompared ? 'active' : ''}" data-compare="${cruise.id}">
            ${isCompared ? '✓ Comparing' : '+ Compare'}
          </button>
        </div>
        <div class="card-body">
          <div class="card-meta-top">
            <span>${escapeHTML(cruise.ship)}</span>
            <span>${cruise.nights} Nights · ${escapeHTML(cruise.dateLabel)}</span>
          </div>
          <h3 class="card-title">${escapeHTML(cruise.title)}</h3>
          <div class="card-route">
            <strong>${escapeHTML(cruise.homeport)}</strong>
            <span>${escapeHTML(routeText)}</span>
          </div>
          ${shipLoc ? `<div style="font-size:0.76rem;color:var(--ink-muted);">📍 Now: <strong style="color:var(--navy);">${escapeHTML(shipLoc.currentLocation)}</strong> (${escapeHTML(shipLoc.currentStatus)})</div>` : ''}
          <div class="card-flight-hint">
            <span>Est. round-trip flight (${state.originAirport} → ${cruise.airportCode})</span>
            <strong>${fmtUSD(minOut + minRet)}/ea</strong>
          </div>
          <div class="card-footer">
            <div class="price-block">
              <strong>${fmtUSD(price)}</strong>${renderDeltaPill(delta)}
              <span>daily est. cruise / guest</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-secondary" data-open-flights="${cruise.id}">Flights</button>
              <button type="button" class="btn-primary" style="height:38px;padding:0 14px;" data-open-cruise="${cruise.id}">Explore Stops</button>
            </div>
          </div>
        </div>
      </article>`;
  }).join('');

  grid.querySelectorAll('[data-open-cruise]').forEach(btn => {
    btn.addEventListener('click', () => openCruise(btn.dataset.openCruise, 'itinerary'));
  });
  grid.querySelectorAll('[data-open-flights]').forEach(btn => {
    btn.addEventListener('click', () => openCruise(btn.dataset.openFlights, 'flights'));
  });
  grid.querySelectorAll('[data-compare]').forEach(btn => {
    btn.addEventListener('click', () => toggleCompare(btn.dataset.compare));
  });
}

function toggleCompare(cruiseId) {
  const idx = state.compareIds.indexOf(cruiseId);
  if (idx >= 0) state.compareIds.splice(idx, 1);
  else {
    if (state.compareIds.length >= 3) state.compareIds.shift();
    state.compareIds.push(cruiseId);
  }
  saveState();
  renderBrowseGrid();
  renderCompareBar();
}

function renderCompareBar() {
  const bar = document.getElementById('compareBar');
  if (state.view !== 'browse' || state.compareIds.length === 0) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  document.getElementById('compareLabel').textContent = `${state.compareIds.length} of 3 sailings selected`;
}

/* ---------- Fleet Tracker View (All 8 Ships + SVG Map + Daily Deltas) ---------- */
function projectLatLng(lat, lng) {
  // Equirectangular projection onto 960 x 430 SVG
  const x = ((lng + 180) / 360) * 960;
  const y = ((90 - lat) / 180) * 430;
  return { x, y };
}

function calcDistanceNM(lat1, lng1, lat2, lng2) {
  const toRad = d => (d * Math.PI) / 180;
  const R = 3440.065; // Earth radius in nautical miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function buildCurvedRoutePath(x1, y1, x2, y2, lift = 18) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  // Normal perpendicular offset so route always arches nicely above/sideways
  const nx = -dy / len;
  const ny = dx / len;
  const arcLift = Math.min(lift, Math.max(8, len * 0.28));
  const cx = mx + nx * arcLift * (ny > 0 ? -1 : 1);
  const cy = my + ny * arcLift * (ny > 0 ? -1 : 1);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const TRACKER_PORT_COORDS = {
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
  'dawes glacier': [57.48, -132.78],
  'ketchikan': [55.34, -131.65],
  'barcelona': [41.35, 2.17],
  'naples': [40.84, 14.26],
  'civitavecchia': [42.09, 11.79],
  'rome': [42.09, 11.79],
  'livorno': [43.55, 10.30],
  'florence': [43.55, 10.30],
  'villefranche': [43.70, 7.31],
  'marina bay': [1.27, 103.86],
  'singapore': [1.27, 103.86]
};

function findTrackerPortCoords(portLabel, live) {
  const lower = String(portLabel || '').toLowerCase();
  for (const [key, coords] of Object.entries(TRACKER_PORT_COORDS)) {
    if (lower.includes(key)) return coords;
  }
  if (typeof live?.nextLat === 'number' && typeof live?.nextLng === 'number') {
    return [live.nextLat, live.nextLng];
  }
  return null;
}

function zoomToBoatAndPort(slug, targetPortLabel, targetCoords) {
  if (!fleetMap || !fleetRouteLayer) return;
  const live = dailyFeed.ships?.[slug];
  if (!live) return;
  const start = [live.lat, live.lng];
  const end = targetCoords || findTrackerPortCoords(targetPortLabel, live);
  fleetRouteLayer.clearLayers();

  if (end) {
    L.polyline([start, end], {
      color: '#C4933E',
      weight: 3.5,
      dashArray: '8, 7',
      className: 'leaflet-route-line'
    }).addTo(fleetRouteLayer);

    L.marker(end, {
      icon: L.divIcon({
        className: 'ship-div-icon',
        html: `<div class="dest-marker-dot" title="${escapeHTML(targetPortLabel)}"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      })
    })
      .bindTooltip(`<strong>Future Stop:</strong> ${escapeHTML(targetPortLabel)}`, { permanent: true, direction: 'top', offset: [0, -8] })
      .addTo(fleetRouteLayer);

    const bounds = L.latLngBounds([start, end]).pad(0.45);
    fleetMap.flyToBounds(bounds, { maxZoom: 10, padding: [55, 55], duration: 0.9 });
  } else {
    fleetMap.flyTo(start, 8, { duration: 0.9 });
  }
}

let fleetMap = null;
let fleetMapLayer = null;
let fleetRouteLayer = null;
let fleetMapInitialized = false;

function focusShipOnMap(slug, animate = true) {
  if (!fleetMap || !fleetRouteLayer) return;
  const ship = FLEET_DIRECTORY.find(s => s.slug === slug);
  if (!ship) return;
  const live = dailyFeed.ships?.[slug];
  if (!live) return;

  fleetRouteLayer.clearLayers();
  const isLiveAIS = dailyFeed.sourceMode === 'live-api';
  const hasDest = !isLiveAIS && typeof live.nextLat === 'number' && typeof live.nextLng === 'number';
  const start = [live.lat, live.lng];
  const pastStops = !isLiveAIS && Array.isArray(live.pastStops) ? live.pastStops : [];
  const boundPts = [start];

  // Draw where the ship has already been this trip (only in sample snapshot mode until live port-call history is connected)
  const pastTrail = !isLiveAIS && Array.isArray(live.pastRoute) && live.pastRoute.length > 1
    ? live.pastRoute
    : (pastStops.length > 0 ? [...pastStops.map(p => [p.lat, p.lng]), start] : []);

  if (pastTrail.length > 1) {
    pastTrail.forEach(pt => boundPts.push(pt));
    L.polyline(pastTrail, {
      color: '#177886',
      weight: 3,
      opacity: 0.85,
      smoothFactor: 1.2
    }).addTo(fleetRouteLayer);
  }

  pastStops.forEach(stop => {
    boundPts.push([stop.lat, stop.lng]);
    L.circleMarker([stop.lat, stop.lng], {
      radius: 5.5,
      color: '#fff',
      weight: 2,
      fillColor: '#177886',
      fillOpacity: 1
    })
      .bindTooltip(`<strong>Visited:</strong> ${escapeHTML(stop.name)}`, { direction: 'top', offset: [0, -6] })
      .addTo(fleetRouteLayer);
  });

  if (hasDest) {
    const end = [live.nextLat, live.nextLng];
    const nextTrail = Array.isArray(live.nextRoute) && live.nextRoute.length > 1
      ? live.nextRoute
      : [start, end];
    nextTrail.forEach(pt => boundPts.push(pt));

    L.polyline(nextTrail, {
      color: '#C4933E',
      weight: 3.5,
      dashArray: '8, 7',
      smoothFactor: 1.2,
      className: 'leaflet-route-line'
    }).addTo(fleetRouteLayer);

    L.marker(end, {
      icon: L.divIcon({
        className: 'ship-div-icon',
        html: `<div class="dest-marker-dot" title="Next: ${escapeHTML(live.nextPort)}"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      })
    })
      .bindTooltip(`<strong>Next Port:</strong> ${escapeHTML(live.nextPort)}`, { direction: 'top', offset: [0, -8] })
      .addTo(fleetRouteLayer);
  }

  if (boundPts.length > 1) {
    const bounds = L.latLngBounds(boundPts).pad(0.28);
    if (animate) fleetMap.flyToBounds(bounds, { maxZoom: 10, padding: [50, 50], duration: 1.0 });
    else fleetMap.fitBounds(bounds, { maxZoom: 10, padding: [50, 50] });
  } else {
    if (animate) fleetMap.flyTo(start, 7, { duration: 0.9 });
    else fleetMap.setView(start, 7);
  }
}

function renderFleetMapMarkers() {
  if (!fleetMap || !fleetMapLayer) return;
  fleetMapLayer.clearLayers();
  FLEET_DIRECTORY.forEach(ship => {
    const live = dailyFeed.ships?.[ship.slug] || { lat: 26, lng: -77, currentStatus: 'Scheduled', currentLocation: ship.homeport };
    const dotColor = live.currentStatus === 'At Sea' ? '#2DD4BF' : (live.currentStatus === 'Embarkation Day' ? '#F4C45E' : '#4ADE80');
    const isActive = state.selectedShipSlug === ship.slug;
    const marker = L.marker([live.lat, live.lng], {
      icon: L.divIcon({
        className: 'ship-div-icon',
        html: `<div class="ship-marker-badge ${isActive ? 'active' : ''}">
          <span class="ship-marker-dot" style="background:${dotColor};"></span>
          <span>${escapeHTML(ship.name.replace('Disney ', ''))}</span>
        </div>`,
        iconSize: [0, 0]
      }),
      zIndexOffset: isActive ? 500 : 100
    });
    marker.on('click', () => {
      state.selectedShipSlug = ship.slug;
      saveState();
      renderFleetView(true);
    });
    marker.addTo(fleetMapLayer);
  });
}

function renderFleetView(zoomToSelected = false) {
  const isLive = dailyFeed.sourceMode === 'live-api';
  document.getElementById('fleetFeedBanner').innerHTML = `
    <div>
      <span class="feed-dot ${isLive ? 'live' : ''}"></span>
      <strong style="color:var(--navy);margin-left:6px;">${isLive ? 'Connected to Live Daily APIs' : 'Sample Daily Snapshot Active'}</strong>
      <span style="color:var(--ink-muted);margin-left:8px;">Last updated: ${escapeHTML(formatUpdatedLabel(dailyFeed.lastUpdated))} · Next scheduled: 06:00 UTC</span>
    </div>
    <span style="font-size:0.78rem;color:var(--teal);font-weight:600;">Tracking all 8 ships</span>
  `;

  const selectedShip = FLEET_DIRECTORY.find(s => s.slug === state.selectedShipSlug) || FLEET_DIRECTORY[0];
  const selLive = dailyFeed.ships?.[selectedShip.slug] || {};
  const hasDestCoords = typeof selLive.nextLat === 'number' && typeof selLive.nextLng === 'number';
  const distNM = hasDestCoords ? Math.round(calcDistanceNM(selLive.lat, selLive.lng, selLive.nextLat, selLive.nextLng)) : null;
  const etaText = selLive.speedKnots > 0 && distNM !== null
    ? `~${Math.max(1, Math.round(distNM / selLive.speedKnots))} hr est. at ${selLive.speedKnots} kn`
    : 'Departing next scheduled sail-away';

  const hintEl = document.getElementById('mapSelectedHint');
  if (hintEl) {
    hintEl.innerHTML = hasDestCoords
      ? `<strong style="color:var(--navy);">${escapeHTML(selectedShip.name)}</strong>: ${escapeHTML(selLive.currentLocation)} → <strong style="color:var(--gold);">${escapeHTML(selLive.nextPort)}</strong> (${distNM.toLocaleString('en-US')} nm)`
      : 'Click any ship pin or card to zoom in and see its route';
  }

  const mapWrap = document.getElementById('fleetMapWrap');
  if (!document.getElementById('fleetLeafletMap')) {
    mapWrap.innerHTML = `
      <div id="fleetLeafletMap" class="fleet-leaflet-map"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap;">
        <div style="display:flex;gap:16px;font-size:0.76rem;color:var(--ink-muted);flex-wrap:wrap;">
          <span>● <strong style="color:#177886;">Teal:</strong> At Sea</span>
          <span>● <strong style="color:#14643E;">Green:</strong> In Port</span>
          <span>● <strong style="color:#C4933E;">Gold:</strong> Embarkation Day</span>
          <span>— <strong style="color:#177886;">Teal Line:</strong> Where It’s Been</span>
          <span>⇢ <strong style="color:#C4933E;">Gold Dashed:</strong> Heading Next</span>
        </div>
        <button type="button" class="btn-secondary" style="height:32px;font-size:0.78rem;" id="zoomOutFleetBtn">↺ Zoom Out to All 8 Ships</button>
      </div>
      <div id="routeSummaryBar"></div>`;
    fleetMapInitialized = false;
  }

  const summaryBar = document.getElementById('routeSummaryBar');
  if (summaryBar && hasDestCoords) {
    const visitedLabel = Array.isArray(selLive.pastStops) && selLive.pastStops.length
      ? selLive.pastStops.map(p => escapeHTML(p.name)).join(' → ') + ' → '
      : '';
    const tripDays = Array.isArray(selLive.currentTripDays) ? selLive.currentTripDays : [];
    const daysHTML = tripDays.length
      ? `<div class="trip-days-wrap">
          <div class="trip-days-label">Current Voyage Schedule — Day by Day (${tripDays.filter(d => d.status === 'done').length} completed · greyed out)</div>
          <div class="trip-days-grid">
            ${tripDays.map((d, idx) => {
              const badge = d.status === 'done' ? '✓ Done' : (d.status === 'current' ? '● Today' : 'View →');
              return `
                <div class="trip-day-pill ${d.status}" data-trip-day-idx="${idx}" data-trip-day-port="${escapeHTML(d.port)}" data-trip-day-status="${d.status}">
                  <div class="trip-day-pill-top">
                    <span>${escapeHTML(d.date)}</span>
                    <span class="day-status-tag">${badge}</span>
                  </div>
                  <div class="day-port">${escapeHTML(d.port)}</div>
                </div>`;
            }).join('')}
          </div>
        </div>`
      : '';

    summaryBar.innerHTML = `
      <div class="route-summary-bar">
        <div>
          <div style="font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--teal);">Full Voyage Trail · ${escapeHTML(selectedShip.name)}</div>
          <div class="route-leg" style="margin-top:2px;flex-wrap:wrap;">
            <span style="color:var(--ink-muted);font-weight:500;">${visitedLabel}</span>
            <span>${escapeHTML(selLive.currentLocation)}</span>
            <span style="color:var(--gold);">→</span>
            <span>${escapeHTML(selLive.nextPort)}</span>
          </div>
        </div>
        <div style="font-size:0.8rem;color:var(--ink-muted);text-align:right;">
          <div><strong style="color:var(--navy);">${distNM.toLocaleString('en-US')} nm</strong> (${Math.round(distNM * 1.151).toLocaleString('en-US')} mi) · ${escapeHTML(etaText)}</div>
          <div style="font-size:0.74rem;">Coords: ${selLive.lat.toFixed(2)}°, ${selLive.lng.toFixed(2)}° → ${selLive.nextLat.toFixed(2)}°, ${selLive.nextLng.toFixed(2)}°</div>
        </div>
      </div>
      ${daysHTML}`;

    summaryBar.querySelectorAll('[data-trip-day-status="upcoming"]').forEach(el => {
      el.addEventListener('click', () => {
        summaryBar.querySelectorAll('.trip-day-pill').forEach(p => p.classList.remove('focused'));
        el.classList.add('focused');
        const targetPort = el.dataset.tripDayPort;
        zoomToBoatAndPort(selectedShip.slug, targetPort);
        document.getElementById('fleetLeafletMap')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  const zoomOutBtn = document.getElementById('zoomOutFleetBtn');
  if (zoomOutBtn) {
    zoomOutBtn.onclick = () => {
      if (!fleetMap) return;
      const allPts = FLEET_DIRECTORY.map(s => {
        const l = dailyFeed.ships?.[s.slug];
        return l ? [l.lat, l.lng] : null;
      }).filter(Boolean);
      if (allPts.length) fleetMap.flyToBounds(L.latLngBounds(allPts).pad(0.18), { maxZoom: 4, duration: 0.9 });
    };
  }

  if (typeof L !== 'undefined') {
    if (!fleetMapInitialized) {
      fleetMap = L.map('fleetLeafletMap', {
        center: [24, -40],
        zoom: 2,
        minZoom: 2,
        maxZoom: 14,
        worldCopyJump: true
      });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
      }).addTo(fleetMap);
      fleetMapLayer = L.layerGroup().addTo(fleetMap);
      fleetRouteLayer = L.layerGroup().addTo(fleetMap);
      fleetMapInitialized = true;
    }
    setTimeout(() => {
      fleetMap.invalidateSize();
      renderFleetMapMarkers();
      if (zoomToSelected) focusShipOnMap(selectedShip.slug, true);
      else {
        const allPts = FLEET_DIRECTORY.map(s => {
          const l = dailyFeed.ships?.[s.slug];
          return l ? [l.lat, l.lng] : null;
        }).filter(Boolean);
        focusShipOnMap(selectedShip.slug, false);
        if (!state.selectedShipSlug && allPts.length) fleetMap.fitBounds(L.latLngBounds(allPts).pad(0.15));
      }
    }, 60);
  }

  document.getElementById('fleetGrid').innerHTML = FLEET_DIRECTORY.map(ship => {
    const live = dailyFeed.ships?.[ship.slug] || {};
    const cruise = CRUISES.find(c => c.id === ship.cruiseId);
    const { price, delta, low30d } = cruise ? getEffectiveCruisePrice(cruise) : { price: 0, delta: 0, low30d: 0 };
    const statusCls = live.currentStatus === 'At Sea' ? 'sea' : (live.currentStatus === 'Embarkation Day' ? 'embark' : 'port');
    const isHighlighted = state.selectedShipSlug === ship.slug;

    return `
      <article class="fleet-card ${isHighlighted ? 'highlighted' : ''}" data-fleet-card="${ship.slug}" style="cursor:pointer;">
        <img src="${ship.image}" alt="${escapeHTML(ship.name)}" />
        <div class="fleet-card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span class="fleet-status-pill ${statusCls}">${escapeHTML(live.currentStatus || 'Scheduled')}</span>
            <span style="font-size:0.72rem;color:var(--ink-muted);">${ship.launched}</span>
          </div>
          <h4 style="font-family:var(--font-display);font-size:1.35rem;line-height:1.1;">${escapeHTML(ship.name)}</h4>
          <div class="fleet-meta-line">${escapeHTML(ship.shipClass)} · ${escapeHTML(ship.tonnage)} · ${escapeHTML(ship.guests)} guests</div>
          <div style="font-size:0.81rem;background:var(--bg);border:1px solid var(--border);border-radius:8px;padding:8px;margin-top:4px;">
            <div><strong>Location:</strong> ${escapeHTML(live.currentLocation || ship.homeport)}</div>
            <div style="color:var(--ink-muted);margin-top:2px;">Next: <strong style="color:var(--navy);">${escapeHTML(live.nextPort || '—')}</strong> · ${live.speedKnots > 0 ? `${live.speedKnots} kn ${escapeHTML(live.heading || '')}` : escapeHTML(live.heading || 'Docked')}</div>
          </div>
          <div style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div>
              <strong style="color:var(--navy);font-size:1rem;">${fmtUSD(price)}</strong>${renderDeltaPill(delta)}
              <div style="font-size:0.69rem;color:var(--ink-muted);">30d low: ${fmtUSD(low30d)}</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              <a href="https://www.vesselfinder.com/?imo=${({magic:'9126807',wonder:'9126819',dream:'9434254',fantasy:'9445590',wish:'9834739',treasure:'9834741',destiny:'9834753',adventure:'9808986'})[ship.slug] || ''}" target="_blank" rel="noopener" class="btn-secondary" style="height:32px;padding:0 9px;font-size:0.72rem;display:inline-flex;align-items:center;text-decoration:none;">Live AIS ↗</a>
              <button type="button" class="btn-primary" style="height:32px;padding:0 11px;font-size:0.76rem;" data-fleet-open="${ship.cruiseId}">Plan →</button>
            </div>
          </div>
        </div>
      </article>`;
  }).join('');

  document.getElementById('fleetGrid').querySelectorAll('[data-fleet-card]').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('[data-fleet-open]')) return;
      state.selectedShipSlug = card.dataset.fleetCard;
      saveState();
      renderFleetView(true);
      document.getElementById('fleetMapWrap').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.getElementById('fleetGrid').querySelectorAll('[data-fleet-open]').forEach(btn => {
    btn.addEventListener('click', () => openCruise(btn.dataset.fleetOpen, 'itinerary'));
  });
}

/* ---------- Workspace ---------- */
function matchesTimeframe(sailDate, tf) {
  if (tf === 'All') return true;
  const month = Number(String(sailDate).slice(5, 7));
  if (tf === 'spring') return month >= 2 && month <= 3;
  if (tf === 'late-spring') return month >= 4 && month <= 5;
  if (tf === 'summer') return month >= 6 && month <= 8;
  return true;
}

function renderWorkspaceSetup() {
  const sf = state.setupFilters || { shipSlug: 'All', timeframe: 'All', length: 'All' };
  const matches = CRUISES.filter(c => {
    if (sf.shipSlug !== 'All' && c.shipSlug !== sf.shipSlug) return false;
    if (!matchesTimeframe(c.sailDate, sf.timeframe)) return false;
    if (sf.length === 'short' && c.nights > 4) return false;
    if (sf.length === 'mid' && (c.nights < 5 || c.nights > 6)) return false;
    if (sf.length === 'long' && c.nights < 7) return false;
    return true;
  });

  document.querySelector('.ws-tabs').classList.add('hidden');
  document.querySelector('.ws-layout').style.gridTemplateColumns = '1fr';
  document.querySelector('.sidebar-stack').classList.add('hidden');

  document.getElementById('workspaceHeader').innerHTML = `
    <div style="padding-bottom:18px;">
      <span class="dock-tag">Step 1 of 2 · Trip Setup</span>
      <h2 class="ws-title">Pick Your Ship &amp; Timeframe</h2>
      <p style="font-size:0.95rem;color:var(--ink-muted);margin-top:6px;">Choose the Disney ship you want to sail and when you'd like to go, then jump straight into matching flights and port-day dropdowns.</p>
    </div>`;

  const shipBtns = [
    `<button type="button" class="ship-pick-btn ${sf.shipSlug === 'All' ? 'active' : ''}" data-setup-ship="All">
      <strong>Any of the 8 Ships</strong>
      <span>Compare all fleet sailings</span>
    </button>`,
    ...FLEET_DIRECTORY.map(s => {
      const c = CRUISES.find(x => x.shipSlug === s.slug);
      const eff = c ? getEffectiveCruisePrice(c) : { price: 0 };
      return `
        <button type="button" class="ship-pick-btn ${sf.shipSlug === s.slug ? 'active' : ''}" data-setup-ship="${s.slug}">
          <strong>${escapeHTML(s.name)}</strong>
          <span>${escapeHTML(s.homeport.split('/')[0].trim())} · from ${fmtUSD(eff.price)}/ea</span>
        </button>`;
    })
  ].join('');

  const matchCards = matches.length
    ? `<div class="cruise-grid" style="margin-top:16px;">
        ${matches.map(cruise => {
          const { price, delta } = getEffectiveCruisePrice(cruise);
          const fl = getFlightsForCruise(cruise, state.originAirport);
          const minRT = Math.min(...fl.outbound.map(f => f.price)) + Math.min(...fl.returns.map(f => f.price));
          return `
            <article class="cruise-card">
              <div class="card-media" style="height:155px;">
                <img src="${cruise.image}" alt="${escapeHTML(cruise.title)}" />
                <span class="card-badge">${escapeHTML(cruise.dateLabel)}</span>
              </div>
              <div class="card-body">
                <div class="card-meta-top">
                  <span>${escapeHTML(cruise.ship)}</span>
                  <span>${cruise.nights} Nights</span>
                </div>
                <h3 class="card-title">${escapeHTML(cruise.title)}</h3>
                <div class="card-route"><strong>${escapeHTML(cruise.homeport)}</strong></div>
                <div class="card-flight-hint">
                  <span>Est. RT flight (${state.originAirport} → ${cruise.airportCode})</span>
                  <strong>${fmtUSD(minRT)}/ea</strong>
                </div>
                <div class="card-footer">
                  <div class="price-block">
                    <strong>${fmtUSD(price)}</strong>${renderDeltaPill(delta)}
                    <span>est. cruise / guest</span>
                  </div>
                  <button type="button" class="btn-primary" style="height:38px;padding:0 14px;" data-start-cruise="${cruise.id}">Plan This Trip →</button>
                </div>
              </div>
            </article>`;
        }).join('')}
      </div>`
    : `<div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:24px;text-align:center;margin-top:16px;">
        <p style="color:var(--ink-muted);">No sample sailing matches that exact ship + timeframe combination.</p>
        <button type="button" class="btn-secondary" style="margin-top:10px;" id="resetSetupBtn">Show All 8 Sailings</button>
      </div>`;

  document.getElementById('workspaceMain').innerHTML = `
    <div class="ws-setup-card">
      <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--teal);">1. Choose a Ship</div>
      <div class="ship-picker-grid">${shipBtns}</div>

      <div class="ws-timeframe-row">
        <div class="field">
          <label for="setupTimeframe">2. Timeframe</label>
          <select id="setupTimeframe">
            <option value="All" ${sf.timeframe === 'All' ? 'selected' : ''}>Any Timeframe</option>
            <option value="spring" ${sf.timeframe === 'spring' ? 'selected' : ''}>Feb – Mar 2027 (Spring)</option>
            <option value="late-spring" ${sf.timeframe === 'late-spring' ? 'selected' : ''}>Apr – May 2027</option>
            <option value="summer" ${sf.timeframe === 'summer' ? 'selected' : ''}>Jun – Aug 2027 (Summer)</option>
          </select>
        </div>
        <div class="field">
          <label for="setupLength">Trip Length</label>
          <select id="setupLength">
            <option value="All" ${sf.length === 'All' ? 'selected' : ''}>Any Length</option>
            <option value="short" ${sf.length === 'short' ? 'selected' : ''}>3–4 Nights</option>
            <option value="mid" ${sf.length === 'mid' ? 'selected' : ''}>5–6 Nights</option>
            <option value="long" ${sf.length === 'long' ? 'selected' : ''}>7+ Nights</option>
          </select>
        </div>
        <div class="field">
          <label for="setupOrigin">Flying From</label>
          <select id="setupOrigin">
            ${ORIGIN_AIRPORTS.map(a => `<option value="${a.code}" ${a.code === state.originAirport ? 'selected' : ''}>${a.city} (${a.code})</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    <div>
      <h3 style="font-family:var(--font-display);font-size:1.6rem;">Matching Sailings (${matches.length})</h3>
      ${matchCards}
    </div>`;

  document.getElementById('workspaceMain').querySelectorAll('[data-setup-ship]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.setupFilters.shipSlug = btn.dataset.setupShip;
      saveState();
      renderWorkspaceSetup();
    });
  });

  document.getElementById('setupTimeframe').addEventListener('change', e => {
    state.setupFilters.timeframe = e.target.value;
    saveState();
    renderWorkspaceSetup();
  });

  document.getElementById('setupLength').addEventListener('change', e => {
    state.setupFilters.length = e.target.value;
    saveState();
    renderWorkspaceSetup();
  });

  document.getElementById('setupOrigin').addEventListener('change', e => {
    state.originAirport = e.target.value;
    document.getElementById('originSelect').value = e.target.value;
    saveState();
    renderWorkspaceSetup();
  });

  const resetBtn = document.getElementById('resetSetupBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.setupFilters = { shipSlug: 'All', timeframe: 'All', length: 'All' };
      saveState();
      renderWorkspaceSetup();
    });
  }

  document.getElementById('workspaceMain').querySelectorAll('[data-start-cruise]').forEach(btn => {
    btn.addEventListener('click', () => openCruise(btn.dataset.startCruise, 'itinerary'));
  });
}

function renderWorkspace() {
  if (state.workspaceMode === 'setup') {
    renderWorkspaceSetup();
    return;
  }

  document.querySelector('.ws-tabs').classList.remove('hidden');
  document.querySelector('.ws-layout').style.gridTemplateColumns = '';
  document.querySelector('.sidebar-stack').classList.remove('hidden');

  const cruise = getActiveCruise();
  const port = HOMEPORT_INFO[cruise.airportCode];
  const shipLoc = dailyFeed.ships?.[cruise.shipSlug];
  ensureDefaultOpenStops(cruise);

  document.getElementById('workspaceHeader').innerHTML = `
    <div class="ws-hero-grid">
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="dock-tag">${escapeHTML(cruise.ship)} · ${escapeHTML(cruise.shipClass)}</span>
          <button type="button" class="btn-secondary" style="height:28px;font-size:0.75rem;padding:0 10px;" id="changeShipTimeBtn">⇄ Change Ship / Timeframe</button>
        </div>
        <h2 class="ws-title">${escapeHTML(cruise.title)}</h2>
        <div class="ws-facts">
          <span><strong>Dates:</strong> ${escapeHTML(cruise.dateLabel)} (${cruise.nights} nights)</span>
          <span><strong>Homeport:</strong> ${escapeHTML(cruise.homeport)}</span>
          <span><strong>Airport:</strong> ${port.airportCode} (${port.transferLabel})</span>
          <span><strong>All Aboard:</strong> ${formatMinsTo12h(parseTimeToMins(cruise.allAboardTime))}</span>
          ${shipLoc ? `<span><strong>Today's Ship Status:</strong> ${escapeHTML(shipLoc.currentLocation)} (${escapeHTML(shipLoc.currentStatus)})</span>` : ''}
        </div>
      </div>
      <img class="ws-thumb" src="${cruise.image}" alt="${escapeHTML(cruise.title)}" />
    </div>`;

  document.getElementById('changeShipTimeBtn').addEventListener('click', () => {
    state.workspaceMode = 'setup';
    saveState();
    renderWorkspace();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.querySelectorAll('.ws-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
  });

  const main = document.getElementById('workspaceMain');
  if (state.activeTab === 'itinerary') renderItineraryTab(main, cruise);
  else if (state.activeTab === 'flights') renderFlightsTab(main, cruise);
  else renderTipsTab(main, cruise);

  renderSummarySidebar(cruise);
  renderAdSlot('adSlotSidebar', 'sidebarRectangle', 'rect', 'Responsive Display · 300×250');
}

function renderItineraryTab(container, cruise) {
  const cat = state.activityCategory;
  const pillHTML = ACTIVITY_CATEGORIES.map(c =>
    `<button type="button" class="filter-pill ${cat === c ? 'active' : ''}" data-cat="${escapeHTML(c)}">${escapeHTML(c)}</button>`
  ).join('');

  const stopsHTML = cruise.itinerary.map(stop => {
    const guide = PORT_GUIDES[stop.portId];
    if (!guide) return '';
    const isOpen = !!state.openStops[`${cruise.id}_${stop.day}`];
    const title = stop.labelOverride || guide.name;
    const dockClass = guide.dockType === 'Tender' ? 'tender' : (guide.dockType === 'At Sea' || guide.dockType === 'Scenic' ? 'sea' : '');
    const customList = (state.customActivities[cruise.id]?.[stop.day]) || [];
    const allActs = stop.isDebark
      ? [
          { id: 'debark-walkoff', title: 'Express Walk-Off (Carry Your Own Luggage)', category: 'Ship Activities', duration: '45 min', pricePerPerson: 0, priceTier: 'Included', ages: 'All Ages', description: 'Fastest way off the ship if you booked a late-morning flight back home.' },
          { id: 'debark-breakfast', title: 'Relaxed Sit-Down Farewell Breakfast', category: 'Food & Drink', duration: '1 hr', pricePerPerson: 0, priceTier: 'Included', ages: 'All Ages', description: 'One last breakfast with your dining servers before strolling to the airport transfer.' },
          ...customList
        ]
      : [...guide.activities, ...customList];

    const filteredActs = cat === 'All' ? allActs : allActs.filter(a => a.category === cat);
    const savedOnDay = state.savedActivities[cruise.id]?.[stop.day] || {};
    const savedCount = Object.keys(savedOnDay).length;

    return `
      <div class="stop-accordion ${isOpen ? 'open' : ''}" data-stop-key="${cruise.id}_${stop.day}">
        <button type="button" class="stop-trigger" data-toggle-stop="${cruise.id}_${stop.day}" aria-expanded="${isOpen}">
          <div class="day-chip">
            <strong>Day ${stop.day}</strong>
            <span>${escapeHTML(stop.date)}</span>
          </div>
          <div class="stop-heading">
            <div class="stop-title-row">
              <h4>${escapeHTML(title)}</h4>
              <span class="dock-tag ${dockClass}">${stop.isDebark ? 'Debark' : escapeHTML(guide.dockType)}</span>
            </div>
            <div class="stop-times">
              ${escapeHTML(stop.ashore)} ${stop.allAboard ? `· All Aboard: <strong>${escapeHTML(stop.allAboard)}</strong>` : ''}
            </div>
          </div>
          <div class="stop-right">
            ${savedCount > 0 ? `<span class="saved-count-pill">${savedCount} saved</span>` : `<span style="font-size:0.78rem;color:var(--ink-muted);">${allActs.length} options</span>`}
            <span class="chevron" aria-hidden="true">⌄</span>
          </div>
        </button>

        <div class="stop-panel">
          <div class="stop-tip"><strong>Local Tip:</strong> ${escapeHTML(stop.isDebark ? `Earliest recommended return flight from ${cruise.airportCode} is ${formatMinsTo12h(parseTimeToMins(HOMEPORT_INFO[cruise.airportCode].earliestSafeReturn))}. Double-check your return flight tab!` : guide.tip)}</div>

          ${filteredActs.length === 0 ? `<p style="font-size:0.86rem;color:var(--ink-muted);padding:6px 0;">No "${escapeHTML(cat)}" items listed for this stop. Switch category to <strong>All</strong> to see everything here.</p>` : `
            <div class="activities-grid">
              ${filteredActs.map(act => {
                const isSaved = !!savedOnDay[act.id];
                return `
                  <div class="activity-card ${isSaved ? 'saved' : ''}">
                    <div class="act-top">
                      <span class="act-cat">${escapeHTML(act.category)}</span>
                      <span class="act-price">${act.pricePerPerson > 0 ? `${fmtUSD(act.pricePerPerson)}/ea` : escapeHTML(act.priceTier || 'Included')}</span>
                    </div>
                    <h5>${escapeHTML(act.title)}</h5>
                    <p>${escapeHTML(act.description)}</p>
                    <div class="act-foot">
                      <span>${escapeHTML(act.duration)} · ${escapeHTML(act.ages)}</span>
                      <button type="button" class="act-toggle-btn ${isSaved ? 'saved' : ''}"
                        data-save-act="${escapeHTML(act.id)}"
                        data-day="${stop.day}">
                        ${isSaved ? '✓ In Plan' : '+ Add to Plan'}
                      </button>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          `}

          <form class="custom-note-form" data-custom-act-form="${stop.day}">
            <input type="text" name="title" placeholder="Add your own idea for Day ${stop.day} (e.g., Souvenir shopping, spa appt)..." required />
            <input type="number" name="price" min="0" step="1" placeholder="Est. $/guest" style="max-width:120px;flex:none;" />
            <button type="submit">+ Add Idea</button>
          </form>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="controls-row">
      <div>
        <h3 style="font-family:var(--font-display);font-size:1.7rem;">Day-by-Day Stops &amp; Things To Do</h3>
        <p style="font-size:0.86rem;color:var(--ink-muted);">Click any stop dropdown below to browse curated excursions, dining, and Disney magic ideas.</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn-secondary" id="expandAllBtn">Expand All</button>
        <button type="button" class="btn-secondary" id="collapseAllBtn">Collapse All</button>
      </div>
    </div>
    <div class="pill-bar">${pillHTML}</div>
    <div class="stops-list">${stopsHTML}</div>
  `;

  container.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activityCategory = btn.dataset.cat;
      saveState();
      renderItineraryTab(container, cruise);
    });
  });

  document.getElementById('expandAllBtn').addEventListener('click', () => {
    cruise.itinerary.forEach(s => { state.openStops[`${cruise.id}_${s.day}`] = true; });
    saveState();
    renderItineraryTab(container, cruise);
  });

  document.getElementById('collapseAllBtn').addEventListener('click', () => {
    cruise.itinerary.forEach(s => { state.openStops[`${cruise.id}_${s.day}`] = false; });
    saveState();
    renderItineraryTab(container, cruise);
  });

  container.querySelectorAll('[data-toggle-stop]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.toggleStop;
      state.openStops[k] = !state.openStops[k];
      saveState();
      const acc = btn.closest('.stop-accordion');
      acc.classList.toggle('open', state.openStops[k]);
      btn.setAttribute('aria-expanded', state.openStops[k]);
    });
  });

  container.querySelectorAll('[data-save-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const day = Number(btn.dataset.day);
      const actId = btn.dataset.saveAct;
      const stop = cruise.itinerary.find(s => s.day === day);
      const guide = PORT_GUIDES[stop.portId];
      const customList = state.customActivities[cruise.id]?.[day] || [];
      const debarkDefaults = [
        { id: 'debark-walkoff', title: 'Express Walk-Off (Carry Your Own Luggage)', category: 'Ship Activities', duration: '45 min', pricePerPerson: 0 },
        { id: 'debark-breakfast', title: 'Relaxed Sit-Down Farewell Breakfast', category: 'Food & Drink', duration: '1 hr', pricePerPerson: 0 }
      ];
      const found = [...(stop.isDebark ? debarkDefaults : guide.activities), ...customList].find(a => a.id === actId);
      if (!found) return;

      if (!state.savedActivities[cruise.id]) state.savedActivities[cruise.id] = {};
      if (!state.savedActivities[cruise.id][day]) state.savedActivities[cruise.id][day] = {};

      if (state.savedActivities[cruise.id][day][actId]) delete state.savedActivities[cruise.id][day][actId];
      else {
        state.savedActivities[cruise.id][day][actId] = {
          title: found.title,
          pricePerPerson: found.pricePerPerson || 0,
          category: found.category,
          duration: found.duration
        };
      }
      saveState();
      renderItineraryTab(container, cruise);
      renderSummarySidebar(cruise);
      updateTripBadge();
    });
  });

  container.querySelectorAll('[data-custom-act-form]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const day = Number(form.dataset.customActForm);
      const title = form.querySelector('input[name="title"]').value.trim();
      const price = Math.max(0, Number(form.querySelector('input[name="price"]').value) || 0);
      if (!title) return;

      const id = `custom-${Date.now()}`;
      if (!state.customActivities[cruise.id]) state.customActivities[cruise.id] = {};
      if (!state.customActivities[cruise.id][day]) state.customActivities[cruise.id][day] = [];
      state.customActivities[cruise.id][day].push({
        id, title, category: 'Family & Kids', duration: 'Custom', pricePerPerson: price,
        priceTier: price > 0 ? `$${price}` : 'Custom', ages: 'All Ages',
        description: 'Added by your group to coordinate this stop.'
      });
      if (!state.savedActivities[cruise.id]) state.savedActivities[cruise.id] = {};
      if (!state.savedActivities[cruise.id][day]) state.savedActivities[cruise.id][day] = {};
      state.savedActivities[cruise.id][day][id] = { title, pricePerPerson: price, category: 'Custom Plan', duration: 'Custom' };

      saveState();
      renderItineraryTab(container, cruise);
      renderSummarySidebar(cruise);
      updateTripBadge();
    });
  });
}

function renderFlightsTab(container, cruise) {
  const port = HOMEPORT_INFO[cruise.airportCode];
  const merged = getMergedFlights(cruise);
  const selectedOutId = state.selectedOutboundByCruise[cruise.id];
  const selectedRetId = state.selectedReturnByCruise[cruise.id];

  const renderFlightRow = (f, kind, isSelected) => `
    <div class="flight-row ${isSelected ? 'selected' : ''}">
      <div>
        <div class="flight-times">
          <span>${formatMinsTo12h(parseTimeToMins(f.departTime))}</span>
          <span class="arrow">→</span>
          <span>${formatMinsTo12h(parseTimeToMins(f.arriveTime))}</span>
        </div>
        <div class="flight-meta">
          <strong>${escapeHTML(f.airline)} ${escapeHTML(f.flightNum)}</strong> · ${escapeHTML(f.origin)} → ${escapeHTML(f.dest)} · ${escapeHTML(formatShortDate(f.date))} · ${escapeHTML(f.stops)} (${formatDuration(f.durationMins)})
        </div>
        <div class="flight-note">${escapeHTML(f.note || '')}</div>
      </div>
      <div>
        <span class="status-badge ${f.eval.status}">${escapeHTML(f.eval.badge)}</span>
        <div class="flight-note">${escapeHTML(f.eval.detail)}</div>
      </div>
      <div class="flight-price-col">
        <strong>${fmtUSD(f.price)}<span style="font-size:0.72rem;font-weight:500;color:var(--ink-muted);"> /guest</span></strong>
        <button type="button" class="${isSelected ? 'btn-secondary' : 'btn-primary'}" style="height:34px;padding:0 13px;font-size:0.8rem;"
          data-pick-flight="${escapeHTML(f.id)}" data-flight-kind="${kind}">
          ${isSelected ? '✓ Selected' : 'Select Flight'}
        </button>
      </div>
    </div>`;

  container.innerHTML = `
    <div class="flight-section-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <h3>Outbound Flights: ${state.originAirport} → ${port.airportCode}</h3>
          <p style="font-size:0.85rem;color:var(--ink-muted);margin-top:3px;">
            Port: <strong>${escapeHTML(port.portName)}</strong> (${port.transferLabel}) · Ship All Aboard: <strong>${formatMinsTo12h(parseTimeToMins(cruise.allAboardTime))}</strong> on ${escapeHTML(formatShortDate(cruise.sailDate))}
          </p>
        </div>
        <div class="field" style="min-width:190px;">
          <label for="wsOriginSelect">Change Home Airport</label>
          <select id="wsOriginSelect">
            ${ORIGIN_AIRPORTS.map(a => `<option value="${a.code}" ${a.code === state.originAirport ? 'selected' : ''}>${a.city} (${a.code})</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="flight-list">${merged.outbound.map(f => renderFlightRow(f, 'outbound', f.id === selectedOutId)).join('')}</div>
    </div>

    <div class="flight-section-card">
      <h3>Return Flights: ${port.airportCode} → ${state.originAirport}</h3>
      <p style="font-size:0.85rem;color:var(--ink-muted);margin-top:3px;">
        Debarkation begins ~<strong>${formatMinsTo12h(parseTimeToMins(cruise.debarkStartTime))}</strong> on ${escapeHTML(formatShortDate(cruise.returnDate))} · Earliest recommended flight: <strong>${formatMinsTo12h(parseTimeToMins(port.earliestSafeReturn))}</strong>
      </p>
      <div class="flight-list">${merged.returns.map(f => renderFlightRow(f, 'returns', f.id === selectedRetId)).join('')}</div>
    </div>

    <div class="flight-section-card">
      <h3>Already Found or Booked a Flight? Test Its Timing</h3>
      <p style="font-size:0.85rem;color:var(--ink-muted);margin-top:3px;">Enter any real flight time below to automatically check if it safely beats your cruise all-aboard or debarkation window.</p>
      <form class="custom-flight-box" id="customFlightForm">
        <div class="custom-flight-grid">
          <div class="field"><label>Direction</label><select name="kind"><option value="outbound">Outbound (to Cruise)</option><option value="returns">Return (Home)</option></select></div>
          <div class="field"><label>Airline &amp; #</label><input name="airline" type="text" placeholder="e.g. Delta 412" required /></div>
          <div class="field"><label>Travel Day</label><select name="dayOffset"><option value="-1">Day Before / Extra Night</option><option value="0" selected>Same Day as Ship</option></select></div>
          <div class="field"><label>Dep / Arr Time</label><input name="time" type="time" value="10:15" required /></div>
          <div class="field"><label>Est. $/Guest</label><input name="price" type="number" min="0" value="320" required /></div>
          <button type="submit" class="btn-primary">Check &amp; Add</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('wsOriginSelect').addEventListener('change', e => {
    state.originAirport = e.target.value;
    document.getElementById('originSelect').value = e.target.value;
    saveState();
    renderFlightsTab(container, cruise);
    renderSummarySidebar(cruise);
  });

  container.querySelectorAll('[data-pick-flight]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pickFlight;
      const kind = btn.dataset.flightKind;
      if (kind === 'outbound') state.selectedOutboundByCruise[cruise.id] = state.selectedOutboundByCruise[cruise.id] === id ? null : id;
      else state.selectedReturnByCruise[cruise.id] = state.selectedReturnByCruise[cruise.id] === id ? null : id;
      saveState();
      renderFlightsTab(container, cruise);
      renderSummarySidebar(cruise);
      updateTripBadge();
    });
  });

  document.getElementById('customFlightForm').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const kind = fd.get('kind');
    const isOut = kind === 'outbound';
    const dayOffset = Number(fd.get('dayOffset'));
    const realOffset = isOut ? dayOffset : (dayOffset === -1 ? 1 : 0);
    const time = String(fd.get('time'));

    const newFlight = {
      id: `custom-fl-${Date.now()}`,
      airline: String(fd.get('airline')).trim(),
      flightNum: '(Custom)',
      origin: isOut ? state.originAirport : port.airportCode,
      dest: isOut ? port.airportCode : state.originAirport,
      date: isOut ? addDaysISO(cruise.sailDate, realOffset) : addDaysISO(cruise.returnDate, realOffset),
      dayOffset: realOffset,
      departTime: isOut ? '07:00' : time,
      arriveTime: isOut ? time : '14:00',
      durationMins: 180,
      stops: 'Custom',
      price: Number(fd.get('price')) || 0,
      note: 'User-entered flight evaluated against port transfer & cruise timing.'
    };

    if (!state.customFlights[cruise.id]) state.customFlights[cruise.id] = { outbound: [], returns: [] };
    state.customFlights[cruise.id][kind].unshift(newFlight);
    if (isOut) state.selectedOutboundByCruise[cruise.id] = newFlight.id;
    else state.selectedReturnByCruise[cruise.id] = newFlight.id;

    saveState();
    renderFlightsTab(container, cruise);
    renderSummarySidebar(cruise);
    updateTripBadge();
  });
}

function renderTipsTab(container, cruise) {
  const port = HOMEPORT_INFO[cruise.airportCode];
  const checked = state.checklist[cruise.id] || {};

  container.innerHTML = `
    <div class="flight-section-card">
      <h3>Airport ↔ Port Transfer Options (${port.airportCode} ↔ ${escapeHTML(port.portName)})</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin-top:4px;">Average transfer time: <strong>${port.transferLabel}</strong> (plan extra buffer on busy sailing mornings).</p>
      <div class="info-grid">
        ${port.transfers.map(t => `
          <div class="info-card">
            <h4>${escapeHTML(t.mode)}</h4>
            <div style="font-size:0.84rem;font-weight:700;color:var(--teal);margin-bottom:6px;">${escapeHTML(t.est)}</div>
            <p style="font-size:0.82rem;color:var(--ink-muted);">${escapeHTML(t.note)}</p>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="flight-section-card">
      <h3>Documents &amp; Booking Window Tips</h3>
      <div class="stop-tip" style="margin-top:12px;"><strong>Passport / ID Rule:</strong> ${escapeHTML(cruise.passportNote)}</div>
      <div style="font-size:0.88rem;color:var(--ink-muted);line-height:1.6;">
        <p><strong style="color:var(--navy);">Excursion &amp; Dining Booking Window:</strong> ${escapeHTML(cruise.bookingWindowTip)}</p>
        <p style="margin-top:8px;"><strong style="color:var(--navy);">Itinerary Highlights:</strong> ${cruise.highlights.map(escapeHTML).join(' · ')}</p>
      </div>
    </div>
    <div class="flight-section-card">
      <h3>Interactive Pre-Cruise Checklist</h3>
      <p style="font-size:0.85rem;color:var(--ink-muted);margin-top:3px;">Progress saves automatically for this cruise.</p>
      <div style="margin-top:10px;">
        ${DEFAULT_CHECKLIST.map(item => `
          <label class="checklist-item ${checked[item.id] ? 'done' : ''}">
            <input type="checkbox" data-chk="${item.id}" ${checked[item.id] ? 'checked' : ''} />
            <span>${escapeHTML(item.text)}</span>
          </label>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-chk]').forEach(box => {
    box.addEventListener('change', () => {
      if (!state.checklist[cruise.id]) state.checklist[cruise.id] = {};
      state.checklist[cruise.id][box.dataset.chk] = box.checked;
      saveState();
      box.closest('.checklist-item').classList.toggle('done', box.checked);
    });
  });
}

function renderSummarySidebar(cruise) {
  const { outbound, returns } = getSelectedFlights(cruise);
  const totals = getTripTotals(cruise);
  const { delta } = getEffectiveCruisePrice(cruise);

  document.getElementById('summarySidebar').innerHTML = `
    <h3>Trip Estimate (${state.travelers} ${state.travelers === 1 ? 'Guest' : 'Guests'})</h3>
    <div>
      <div class="summary-line">
        <span>Cruise (${cruise.nights}n) ${renderDeltaPill(delta)}</span>
        <strong>${fmtUSD(totals.cruiseTotal)}</strong>
      </div>
      <div class="summary-line">
        <span>Outbound Flight</span>
        <strong>${outbound ? `${fmtUSD(outbound.price * state.travelers)}<br><span class="status-badge ${outbound.eval.status}" style="margin-top:4px;">${escapeHTML(outbound.eval.status.toUpperCase())}</span>` : '<span style="color:var(--ink-muted);font-weight:500;">Not picked</span>'}</strong>
      </div>
      <div class="summary-line">
        <span>Return Flight</span>
        <strong>${returns ? `${fmtUSD(returns.price * state.travelers)}<br><span class="status-badge ${returns.eval.status}" style="margin-top:4px;">${escapeHTML(returns.eval.status.toUpperCase())}</span>` : '<span style="color:var(--ink-muted);font-weight:500;">Not picked</span>'}</strong>
      </div>
      <div class="summary-line">
        <span>Saved Stop Activities (${totals.savedCount})</span>
        <strong>${fmtUSD(totals.activitiesTotal)}</strong>
      </div>
    </div>
    <div class="summary-total">
      <span>Est. Total</span>
      <strong>${fmtUSD(totals.grandTotal)}</strong>
    </div>
    <p style="font-size:0.75rem;color:var(--ink-muted);">Excludes taxes, port fees, gratuities, ground transfers, and pre-cruise hotel.</p>
    <button type="button" class="btn-primary" style="width:100%;" id="sidebarOpenDrawerBtn">Review Full Plan (${totals.savedCount + totals.flightCount})</button>
    <button type="button" class="btn-secondary" style="width:100%;" id="sidebarGoFlightsBtn">${outbound && returns ? 'Adjust Flights' : 'Pick Matching Flights →'}</button>
  `;

  document.getElementById('sidebarOpenDrawerBtn').addEventListener('click', openDrawer);
  document.getElementById('sidebarGoFlightsBtn').addEventListener('click', () => {
    state.activeTab = 'flights';
    saveState();
    renderWorkspace();
  });
}

/* ---------- Drawer, Compare & AdSense Compliance Modals ---------- */
function renderDrawer() {
  const cruise = getActiveCruise();
  const { outbound, returns } = getSelectedFlights(cruise);
  const saved = getSavedActivitiesList(cruise.id);
  const totals = getTripTotals(cruise);

  document.getElementById('drawerBody').innerHTML = `
    <div style="background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:14px;">
      <div style="font-size:0.74rem;font-weight:700;color:var(--teal);text-transform:uppercase;">Active Cruise</div>
      <div style="font-family:var(--font-display);font-size:1.35rem;font-weight:700;color:var(--navy);">${escapeHTML(cruise.title)}</div>
      <div style="font-size:0.82rem;color:var(--ink-muted);">${escapeHTML(cruise.ship)} · ${escapeHTML(cruise.dateLabel)} · ${state.travelers} guests</div>
    </div>
    <div>
      <h4 style="font-size:0.9rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:8px;">Selected Flights</h4>
      <div style="display:flex;flex-direction:column;gap:8px;font-size:0.84rem;">
        <div class="info-card" style="padding:12px;">
          <strong>Outbound:</strong> ${outbound ? `${escapeHTML(outbound.airline)} ${escapeHTML(outbound.flightNum)} (${escapeHTML(formatShortDate(outbound.date))}, arr ${formatMinsTo12h(parseTimeToMins(outbound.arriveTime))}) — ${fmtUSD(outbound.price)}/ea` : 'None selected yet'}
          ${outbound ? `<div style="margin-top:5px;"><span class="status-badge ${outbound.eval.status}">${escapeHTML(outbound.eval.badge)}</span></div>` : ''}
        </div>
        <div class="info-card" style="padding:12px;">
          <strong>Return:</strong> ${returns ? `${escapeHTML(returns.airline)} ${escapeHTML(returns.flightNum)} (${escapeHTML(formatShortDate(returns.date))}, dep ${formatMinsTo12h(parseTimeToMins(returns.departTime))}) — ${fmtUSD(returns.price)}/ea` : 'None selected yet'}
          ${returns ? `<div style="margin-top:5px;"><span class="status-badge ${returns.eval.status}">${escapeHTML(returns.eval.badge)}</span></div>` : ''}
        </div>
      </div>
    </div>
    <div>
      <h4 style="font-size:0.9rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:8px;">Saved Port Activities (${saved.length})</h4>
      ${saved.length === 0 ? `<p style="font-size:0.84rem;color:var(--ink-muted);">Expand any stop dropdown to save excursions, beach days, and onboard highlights here.</p>` : `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${saved.map(item => `
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:10px 12px;">
              <div>
                <div style="font-size:0.72rem;font-weight:700;color:var(--teal);">Day ${item.day} · ${escapeHTML(item.category)}</div>
                <div style="font-size:0.86rem;font-weight:600;color:var(--navy);">${escapeHTML(item.title)}</div>
                <div style="font-size:0.78rem;color:var(--ink-muted);">${item.pricePerPerson > 0 ? `${fmtUSD(item.pricePerPerson)}/ea (${fmtUSD(item.pricePerPerson * state.travelers)} total)` : 'Included / Custom'}</div>
              </div>
              <button type="button" data-rm-act="${escapeHTML(item.actId)}" data-rm-day="${item.day}" style="border:none;background:none;color:var(--ink-muted);font-size:1.1rem;" aria-label="Remove">×</button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
    <div style="border-top:2px solid var(--navy);padding-top:12px;display:flex;justify-content:space-between;align-items:baseline;">
      <span style="font-weight:600;">Estimated Grand Total</span>
      <strong style="font-size:1.35rem;color:var(--navy);">${fmtUSD(totals.grandTotal)}</strong>
    </div>
  `;

  document.getElementById('drawerBody').querySelectorAll('[data-rm-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const day = Number(btn.dataset.rmDay);
      const id = btn.dataset.rmAct;
      if (state.savedActivities[cruise.id]?.[day]) delete state.savedActivities[cruise.id][day][id];
      saveState();
      renderDrawer();
      if (state.view === 'workspace') renderWorkspace();
      updateTripBadge();
    });
  });
}

function openDrawer() {
  renderDrawer();
  document.getElementById('overlay').classList.add('open');
  document.getElementById('tripDrawer').classList.add('open');
}

function openCompareModal() {
  const cruises = state.compareIds.map(id => CRUISES.find(c => c.id === id)).filter(Boolean);
  if (!cruises.length) return;
  const rows = [
    ['Ship', c => escapeHTML(c.ship)],
    ['Dates & Length', c => `${escapeHTML(c.dateLabel)} (${c.nights}n)`],
    ['Homeport & Airport', c => `${escapeHTML(c.homeport)} (${c.airportCode})`],
    ['Today’s Est. Fare', c => { const p = getEffectiveCruisePrice(c); return `${fmtUSD(p.price)}/ea ${renderDeltaPill(p.delta)}`; }],
    ['Est. RT Flight (' + state.originAirport + ')', c => {
      const fl = getFlightsForCruise(c, state.originAirport);
      return fmtUSD(Math.min(...fl.outbound.map(f => f.price)) + Math.min(...fl.returns.map(f => f.price))) + '/ea';
    }],
    ['Passport Note', c => escapeHTML(c.passportNote)],
    ['Action', c => `<button type="button" class="btn-primary" style="height:34px;padding:0 12px;font-size:0.8rem;" data-cmp-open="${c.id}">Plan Sailing</button>`]
  ];
  document.getElementById('compareTableWrap').innerHTML = `
    <table class="compare-table">
      <thead><tr><th>Feature</th>${cruises.map(c => `<th>${escapeHTML(c.title)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, fn]) => `<tr><th>${escapeHTML(label)}</th>${cruises.map(c => `<td>${fn(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;
  document.getElementById('compareTableWrap').querySelectorAll('[data-cmp-open]').forEach(btn => {
    btn.addEventListener('click', () => { closeOverlays(); openCruise(btn.dataset.cmpOpen, 'itinerary'); });
  });
  document.getElementById('overlay').classList.add('open');
  document.getElementById('compareModal').classList.add('open');
}

function openPolicyModal(type) {
  const email = escapeHTML(SITE_CONFIG.contactEmail);
  const updated = escapeHTML(SITE_CONFIG.lastPolicyUpdate);
  const pages = {
    about: {
      title: 'About & Daily Data Methodology',
      html: `<p><strong>Pixie &amp; Port</strong> helps families coordinate Disney Cruise Line sailings across all 8 ships with smart flight timing buffers and expandable port-day excursion guides.</p>
        <h4>How Daily Updates Work</h4>
        <p>Our snapshot feed (<code>data/daily-feed.json</code>) refreshes once every 24 hours at 06:00 UTC via GitHub Actions. When live API credentials are connected, ship coordinates come from maritime AIS feeds and fares come from licensed partner pricing APIs. Until then, clearly labeled illustrative estimates are displayed.</p>
        <h4>Independence Notice</h4>
        <p>This site is an independent planning resource and is not affiliated with, sponsored by, or endorsed by The Walt Disney Company or Disney Cruise Line.</p>`
    },
    privacy: {
      title: 'Privacy & Cookie Policy',
      html: `<p><em>Last updated: ${updated}</em></p>
        <h4>1. Trip Planning Storage</h4>
        <p>Your saved activities, flight selections, guest count, and checklist progress are stored locally inside your own browser using <code>localStorage</code>. We do not sell or upload your personal itinerary.</p>
        <h4>2. Google AdSense &amp; Third-Party Cookies</h4>
        <p>To support free hosting and daily data updates, this site displays (or is configured to display) advertisements served by <strong>Google AdSense</strong>. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.</p>
        <p>You may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info</a>.</p>`
    },
    terms: {
      title: 'Terms of Use & Disclaimer',
      html: `<p><em>Last updated: ${updated}</em></p>
        <p>All cruise fares, flight schedules, ship coordinates, transfer times, and passport guidance are provided for <strong>informational planning purposes only</strong>. Always verify final boarding windows, pricing, cancellation terms, and government travel requirements directly with Disney Cruise Line and your airline before purchasing.</p>
        <p>Ads and optional future affiliate links help fund hosting and daily feed maintenance at no extra cost to visitors.</p>`
    },
    contact: {
      title: 'Contact & Feedback',
      html: `<p>Have a correction for a port stop, want to suggest a ship itinerary, or have questions about advertising/privacy?</p>
        <p>Email us at: <strong>${email}</strong></p>
        <p style="font-size:0.82rem;color:var(--ink-muted);">Note for site owner: update <code>SITE_CONFIG.contactEmail</code> and <code>SITE_CONFIG.domain</code> in <code>config.js</code> before applying for Google AdSense.</p>`
    }
  };
  const page = pages[type] || pages.about;
  document.getElementById('policyTitle').textContent = page.title;
  document.getElementById('policyBody').innerHTML = page.html;
  document.getElementById('overlay').classList.add('open');
  document.getElementById('policyModal').classList.add('open');
}

function closeOverlays() {
  document.getElementById('overlay').classList.remove('open');
  document.getElementById('tripDrawer').classList.remove('open');
  document.getElementById('compareModal').classList.remove('open');
  document.getElementById('policyModal').classList.remove('open');
}

function updateTripBadge() {
  const cruise = getActiveCruise();
  const totals = getTripTotals(cruise);
  document.getElementById('tripBadge').textContent = totals.savedCount + totals.flightCount;
  document.getElementById('guestCount').textContent = state.travelers;
}

function renderAll() {
  const isBrowse = state.view === 'browse';
  const isFleet = state.view === 'fleet';
  const isWs = state.view === 'workspace';

  document.getElementById('browseView').classList.toggle('hidden', !isBrowse);
  document.getElementById('fleetView').classList.toggle('hidden', !isFleet);
  document.getElementById('workspaceView').classList.toggle('hidden', !isWs);

  document.getElementById('navBrowseBtn').classList.toggle('active', isBrowse);
  document.getElementById('navFleetBtn').classList.toggle('active', isFleet);
  document.getElementById('navWorkspaceBtn').classList.toggle('active', isWs);

  const toggleBtn = document.getElementById('toggleAdPreviewBtn');
  if (toggleBtn) {
    toggleBtn.textContent = SITE_CONFIG?.adsense?.enabled
      ? 'Google AdSense: Live'
      : `Ad Preview Slots: ${state.adPreviewOn ? 'On' : 'Off'}`;
  }

  updateTripBadge();
  updateCookieBanner();

  if (isBrowse) {
    renderBrowseGrid();
    renderCompareBar();
    renderAdSlot('adSlotTop', 'topLeaderboard', 'banner', 'Responsive Leaderboard · 728×90');
    renderAdSlot('adSlotInFeed', 'inFeedBanner', 'banner', 'Responsive In-Feed Display Unit');
  } else if (isFleet) {
    document.getElementById('compareBar').classList.add('hidden');
    renderFleetView();
    renderAdSlot('adSlotFleet', 'fleetFooter', 'banner', 'Responsive Footer Display Unit');
  } else {
    document.getElementById('compareBar').classList.add('hidden');
    renderWorkspace();
  }
}

initSelectors();
bindEvents();
renderAll();
loadDailyFeed();
loadSailings2027();
