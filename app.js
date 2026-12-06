// Drift — Daylight Oceanographic Atlas, Major Rivers, Named Currents,
// Live Coastal Telemetry, Timeline Scrubber, 15 Multi-Species Sanctuaries & Local Action Brief

import {
  PRESET_CITIES,
  CITY_CATALOG,
  MAJOR_RIVERS,
  CURRENT_LABELS,
  GYRE_CENTERS,
  WILDLIFE_ZONES,
  SPECIES_DB,
  PLASTIC_TYPES,
  loadWorldGeo,
  isLand,
  findNearestOceanPoint,
  matchLocalCity,
} from './js/world-geo.js';
import {
  sampleOceanCurrent,
  sampleCurrentSpeedCmS,
  nearestGyre,
  classifySourceRegion,
  stepDrifter,
} from './js/ocean-physics.js';

const canvas = document.getElementById('oceanCanvas');
const ctx = canvas.getContext('2d');
const trailCanvas = document.createElement('canvas');
const trailCtx = trailCanvas.getContext('2d');
const landCache = document.createElement('canvas');
landCache.width = 2400;
landCache.height = 1200;
const landCtx = landCache.getContext('2d');

// DOM refs
const searchForm = document.getElementById('searchForm');
const citySearchInput = document.getElementById('citySearchInput');
const citySuggestions = document.getElementById('citySuggestions');
const searchSubmitBtn = document.getElementById('searchSubmitBtn');
const presetStrip = document.getElementById('presetStrip');
const simYearBadge = document.getElementById('simYearBadge');
const originEyebrow = document.getElementById('originEyebrow');
const originTitle = document.getElementById('originTitle');
const originSub = document.getElementById('originSub');
const coastalLiveText = document.getElementById('coastalLiveText');
const modeForwardBtn = document.getElementById('modeForwardBtn');
const modeReverseBtn = document.getElementById('modeReverseBtn');
const sourcesPanel = document.getElementById('sourcesPanel');
const sourcesList = document.getElementById('sourcesList');

const statDist = document.getElementById('statDist');
const statGyreLabel = document.getElementById('statGyreLabel');
const statGyre = document.getElementById('statGyre');
const statShards = document.getElementById('statShards');
const statSaved = document.getElementById('statSaved');
const preventedTag = document.getElementById('preventedTag');

const plasticGrid = document.getElementById('plasticGrid');
const plasticNote = document.getElementById('plasticNote');
const fixInterceptor = document.getElementById('fixInterceptor');
const fixBioswale = document.getElementById('fixBioswale');
const fixPolicy = document.getElementById('fixPolicy');
const wildlifeList = document.getElementById('wildlifeList');

const mapTooltip = document.getElementById('mapTooltip');
const legPlumeLabel = document.getElementById('legPlumeLabel');
const habitatCard = document.getElementById('habitatCard');
const closeHabitatBtn = document.getElementById('closeHabitatBtn');
const habRegion = document.getElementById('habRegion');
const habName = document.getElementById('habName');
const habSpeciesGrid = document.getElementById('habSpeciesGrid');

const playPauseBtn = document.getElementById('playPauseBtn');
const speedBtn = document.getElementById('speedBtn');
const relaunchBtn = document.getElementById('relaunchBtn');
const resetViewBtn = document.getElementById('resetViewBtn');
const yearScrubber = document.getElementById('yearScrubber');
const scrubLabel = document.getElementById('scrubLabel');
const layerCurrents = document.getElementById('layerCurrents');
const layerGyres = document.getElementById('layerGyres');
const layerWildlife = document.getElementById('layerWildlife');

// Action Brief Modal refs
const openBriefBtn = document.getElementById('openBriefBtn');
const briefModal = document.getElementById('briefModal');
const closeBriefBtn = document.getElementById('closeBriefBtn');
const briefModalTitle = document.getElementById('briefModalTitle');
const briefSummaryGrid = document.getElementById('briefSummaryGrid');
const briefTextOutput = document.getElementById('briefTextOutput');
const copyBriefBtn = document.getElementById('copyBriefBtn');
const printBriefBtn = document.getElementById('printBriefBtn');

const state = {
  width: 1100,
  height: 760,
  mapBox: { x: 24, y: 80, w: 1052, h: 526 },
  zoom: 1.0,
  panX: 0,
  panY: 0,
  goalZoom: 1.0,
  goalPanX: 0,
  goalPanY: 0,
  playing: true,
  direction: 1, // 1 = Forward (+10y), -1 = Reverse (-10y)
  speedMult: 1,
  simYears: 0,
  plasticKey: 'bottle',
  showCurrents: true,
  showGyres: true,
  showWildlife: true,
  selectedHabitat: null,
  coastalWeather: null,
  latestSources: [],
  latestCrossed: [],
  origin: {
    name: PRESET_CITIES[0].name,
    river: PRESET_CITIES[0].river,
    clickLon: PRESET_CITIES[0].lon,
    clickLat: PRESET_CITIES[0].lat,
    outletLon: PRESET_CITIES[0].outlet[0],
    outletLat: PRESET_CITIES[0].outlet[1],
  },
  ambient: [],
  drifters: [],
  lastTs: performance.now(),
  geoReady: false,
};

function computeMapBox() {
  const padX = 24;
  const padTop = 50;
  const padBot = 66;
  const availW = Math.max(320, state.width - padX * 2);
  const availH = Math.max(200, state.height - padTop - padBot);
  let w = availW;
  let h = w / 2.0;
  if (h > availH) {
    h = availH;
    w = h * 2.0;
  }
  state.mapBox = {
    x: (state.width - w) / 2,
    y: padTop + (availH - h) / 2,
    w,
    h,
  };
}

function lonLatToWorld(lon, lat) {
  const b = state.mapBox;
  const x = b.x + ((lon + 180) / 360) * b.w;
  const y = b.y + ((90 - lat) / 180) * b.h;
  return [x, y];
}

function lonLatToScreen(lon, lat) {
  const [wx, wy] = lonLatToWorld(lon, lat);
  return [wx * state.zoom + state.panX, wy * state.zoom + state.panY];
}

function screenToLonLat(sx, sy) {
  const b = state.mapBox;
  const wx = (sx - state.panX) / state.zoom;
  const wy = (sy - state.panY) / state.zoom;
  const lon = ((wx - b.x) / b.w) * 360 - 180;
  const lat = 90 - ((wy - b.y) / b.h) * 180;
  return [Math.max(-179, Math.min(179, lon)), Math.max(-74, Math.min(82, lat))];
}

function clampPan(px, py, z) {
  if (z <= 1.01) return [0, 0];
  const minX = state.width * (1 - z);
  const minY = state.height * (1 - z);
  return [Math.min(40, Math.max(minX - 40, px)), Math.min(40, Math.max(minY - 40, py))];
}

function zoomToLonLat(lon, lat, targetZoom = 2.6) {
  const [wx, wy] = lonLatToWorld(lon, lat);
  state.goalZoom = targetZoom;
  const [cx, cy] = clampPan(state.width / 2 - wx * targetZoom, state.height / 2 - wy * targetZoom, targetZoom);
  state.goalPanX = cx;
  state.goalPanY = cy;
}

function resetView() {
  state.goalZoom = 1.0;
  state.goalPanX = 0;
  state.goalPanY = 0;
}

function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  state.width = Math.max(400, Math.round(rect.width));
  state.height = Math.max(300, Math.round(rect.height));
  canvas.width = state.width;
  canvas.height = state.height;
  trailCanvas.width = state.width;
  trailCanvas.height = state.height;
  computeMapBox();
  trailCtx.clearRect(0, 0, state.width, state.height);
}
window.addEventListener('resize', resize);
resize();

// Daylight National-Geographic Style Landmasses + Shallow Turquoise Shelf + Major World Rivers
function renderHighResLandCache(geojson) {
  const lw = landCache.width;
  const lh = landCache.height;
  landCtx.clearRect(0, 0, lw, lh);

  const traceAll = () => {
    landCtx.beginPath();
    for (const feat of geojson.features) {
      const geom = feat.geometry;
      const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
      for (const poly of polys) {
        for (const ring of poly) {
          ring.forEach(([lon, lat], idx) => {
            const x = ((lon + 180) / 360) * lw;
            const y = ((90 - lat) / 180) * lh;
            if (idx === 0) landCtx.moveTo(x, y);
            else landCtx.lineTo(x, y);
          });
          landCtx.closePath();
        }
      }
    }
  };

  // Shallow turquoise coastal shelf glow
  traceAll();
  landCtx.save();
  landCtx.shadowColor = 'rgba(218, 243, 248, 0.95)';
  landCtx.shadowBlur = 18;
  landCtx.fillStyle = '#e8e3d6';
  landCtx.fill();
  landCtx.restore();

  // Warm matte-parchment atlas continents
  const landGrad = landCtx.createLinearGradient(0, 0, 0, lh);
  landGrad.addColorStop(0, '#eeebe3');
  landGrad.addColorStop(0.5, '#e7e1d3');
  landGrad.addColorStop(1, '#f0eee8');
  traceAll();
  landCtx.fillStyle = landGrad;
  landCtx.fill();

  // Major plastic-carrying world river arteries
  landCtx.save();
  landCtx.strokeStyle = 'rgba(72, 134, 174, 0.58)';
  landCtx.lineWidth = 1.65;
  landCtx.lineCap = 'round';
  landCtx.lineJoin = 'round';
  for (const riv of MAJOR_RIVERS) {
    landCtx.beginPath();
    riv.pts.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * lw;
      const y = ((90 - lat) / 180) * lh;
      if (idx === 0) landCtx.moveTo(x, y);
      else landCtx.lineTo(x, y);
    });
    landCtx.stroke();
  }
  landCtx.restore();

  // Crisp cartographic shoreline contour
  traceAll();
  landCtx.strokeStyle = '#8fa3ad';
  landCtx.lineWidth = 1.4;
  landCtx.stroke();
}

function initAmbientFlow() {
  state.ambient = [];
  for (let i = 0; i < 2400; i++) state.ambient.push(spawnAmbientParticle());
}

function spawnAmbientParticle() {
  for (let tries = 0; tries < 12; tries++) {
    const lon = Math.random() * 360 - 180;
    const lat = Math.random() * 144 - 70;
    if (!isLand(lon, lat)) return { lon, lat, age: Math.random() * 85, maxAge: 55 + Math.random() * 65 };
  }
  return { lon: -140, lat: 20, age: 0, maxAge: 70 };
}

function computeInterceptRate() {
  let remain = 1.0;
  if (fixInterceptor.checked) remain *= 0.22;
  if (fixBioswale.checked) remain *= state.plasticKey === 'tire' || state.plasticKey === 'microfiber' ? 0.32 : 0.72;
  if (fixPolicy.checked) remain *= state.plasticKey === 'bottle' ? 0.55 : 0.85;
  return Math.min(0.96, 1 - remain);
}

// Fetch live real-time coastal wind & wave conditions via Open-Meteo (free, no key)
let weatherReqId = 0;
async function fetchLiveCoastalConditions(lon, lat) {
  const reqId = ++weatherReqId;
  coastalLiveText.textContent = 'Checking live coastal wind & swell...';
  try {
    const [wxRes, marRes] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=wind_speed_10m,wind_direction_10m`),
      fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=wave_height`),
    ]);
    if (reqId !== weatherReqId) return;
    const wx = wxRes.ok ? await wxRes.json() : null;
    const mar = marRes.ok ? await marRes.json() : null;
    const windKmh = wx?.current?.wind_speed_10m;
    const windDeg = wx?.current?.wind_direction_10m;
    const waveM = mar?.current?.wave_height;
    const compass = windDeg != null
      ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((windDeg + 360) % 360) / 45) % 8]
      : '';
    const { cmS, compass: curDir } = sampleCurrentSpeedCmS(lon, lat);
    state.coastalWeather = { windKmh, compass, waveM, cmS, curDir };
    const parts = [];
    if (windKmh != null) parts.push(`Wind ${Math.round(windKmh)} km/h ${compass}`);
    if (waveM != null) parts.push(`Swell ${waveM.toFixed(1)} m`);
    parts.push(`Current ${Math.round(cmS)} cm/s ${curDir}`);
    coastalLiveText.textContent = `Live: ${parts.join(' · ')}`;
  } catch {
    if (reqId !== weatherReqId) return;
    const { cmS, compass: curDir } = sampleCurrentSpeedCmS(lon, lat);
    state.coastalWeather = { cmS, curDir };
    coastalLiveText.textContent = `Model current: ${Math.round(cmS)} cm/s ${curDir} at outlet`;
  }
}

function releasePlume(lon, lat, label = null, riverLabel = null, explicitOutlet = null) {
  const [outLon, outLat] = explicitOutlet || findNearestOceanPoint(lon, lat);
  const { gyre } = nearestGyre(outLon, outLat);

  state.origin = {
    name: label || `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`,
    river: riverLabel || (isLand(lon, lat) ? 'Watershed Runoff' : 'Open-Ocean Release'),
    clickLon: lon,
    clickLat: lat,
    outletLon: outLon,
    outletLat: outLat,
  };
  originEyebrow.textContent = state.direction < 0 ? 'Target Beach / City' : 'Release Origin';
  originTitle.textContent = state.origin.name;
  originSub.textContent = state.direction < 0
    ? `Tracing backward −10 yrs from ${state.origin.river}`
    : `${state.origin.river} → ${gyre.name}`;
  sourcesPanel.classList.toggle('hidden', state.direction > 0);
  statGyreLabel.textContent = state.direction < 0 ? 'From Open Gyre' : 'Trapped in Gyre';
  legPlumeLabel.textContent = state.direction < 0 ? 'Back-Tracked Path' : 'Drifting Plume';

  const interceptRate = computeInterceptRate();
  const totalCount = 130;
  const interceptedCount = Math.round(totalCount * interceptRate);

  state.simYears = 0;
  yearScrubber.value = '0';
  scrubLabel.textContent = state.direction < 0 ? '−Yr 0.0' : 'Yr 0.0';
  state.drifters = [];
  for (let i = 0; i < totalCount; i++) {
    const intercepted = i < interceptedCount;
    const startLonRaw = outLon + (Math.random() - 0.5) * 2.4;
    const startLatRaw = outLat + (Math.random() - 0.5) * 1.8;
    const sLon = isLand(startLonRaw, startLatRaw) ? outLon : startLonRaw;
    const sLat = isLand(startLonRaw, startLatRaw) ? outLat : startLatRaw;
    state.drifters.push({
      startLon: sLon,
      startLat: sLat,
      lon: sLon,
      lat: sLat,
      // Small offset around river mouth so intercepted particles are visibly trapped at source
      trapLon: outLon + (Math.random() - 0.5) * 1.2,
      trapLat: outLat + (Math.random() - 0.5) * 0.9,
      trail: [[sLon, sLat]],
      distKm: 0,
      beached: false,
      transitYears: null,
      sourceRegion: null,
      intercepted,
      wildlifeHit: new Set(),
    });
  }
  lastCrossedKey = '';
  updateTelemetry();
  fetchLiveCoastalConditions(outLon, outLat);
}

// Fast-forward or rewind cleanly to any target year (0.0 -> 10.0) when user drags scrubber
function scrubToYear(targetYear) {
  const pCfg = PLASTIC_TYPES[state.plasticKey];
  state.simYears = 0;
  for (const d of state.drifters) {
    d.lon = d.startLon;
    d.lat = d.startLat;
    d.trail = [[d.startLon, d.startLat]];
    d.distKm = 0;
    d.beached = false;
    d.transitYears = null;
    d.sourceRegion = null;
    d.wildlifeHit = new Set();
  }
  const step = 0.08;
  while (state.simYears < targetYear - 0.001) {
    const dt = Math.min(step, targetYear - state.simYears);
    state.simYears += dt;
    for (const d of state.drifters) {
      stepDrifter(d, dt, pCfg.windage, state.direction, state.origin.outletLon, state.origin.outletLat, state.simYears);
    }
  }
  lastCrossedKey = '';
  updateTelemetry();
}

function openHabitatInspector(wz, shouldZoom = true) {
  state.selectedHabitat = wz;
  habRegion.textContent = `${wz.region} · ${wz.species.length} affected species`;
  habName.textContent = wz.name;
  habSpeciesGrid.innerHTML = wz.species
    .map((spKey) => {
      const sp = SPECIES_DB[spKey];
      return `
        <div class="species-row">
          <img src="${sp.photo}" alt="${sp.name}" />
          <div class="species-info">
            <div class="species-top">
              <strong>${sp.name}</strong>
              <span class="species-status">${sp.status}</span>
            </div>
            <p>${sp.threat}</p>
            <a href="${sp.url}" target="_blank" rel="noopener">View on iNaturalist →</a>
          </div>
        </div>`;
    })
    .join('');

  habitatCard.classList.remove('hidden');
  if (shouldZoom) zoomToLonLat(wz.lon, wz.lat, 2.5);
}

let lastCrossedKey = '';
function updateTelemetry() {
  const total = state.drifters.length || 1;
  const active = state.drifters.filter(d => !d.intercepted);
  const intercepted = state.drifters.length - active.length;
  const interceptPct = Math.round((intercepted / total) * 100);

  let distSum = 0;
  let inGyre = 0;
  const crossedIds = new Set();

  for (const d of active) {
    distSum += d.distKm;
    const { normDist } = nearestGyre(d.lon, d.lat);
    if (normDist < 1.2) inGyre++;
    for (const wzName of d.wildlifeHit) crossedIds.add(wzName);
  }

  const avgDist = active.length ? Math.round(distSum / active.length) : 0;
  const gyrePct = active.length ? Math.round((inGyre / active.length) * 100) : 0;
  const pCfg = PLASTIC_TYPES[state.plasticKey];
  const shards = Math.max(1, Math.round(1 + Math.pow(state.simYears, 1.85) * 180 * pCfg.fragRate));

  simYearBadge.textContent = state.direction < 0 ? `−Year ${state.simYears.toFixed(1)}` : `Year ${state.simYears.toFixed(1)}`;
  scrubLabel.textContent = state.direction < 0 ? `−Yr ${state.simYears.toFixed(1)}` : `Yr ${state.simYears.toFixed(1)}`;
  yearScrubber.value = state.simYears.toFixed(1);

  statDist.textContent = `${avgDist.toLocaleString()} km`;
  statGyre.textContent = `${gyrePct}%`;
  statShards.textContent = `${shards.toLocaleString()}×`;
  statSaved.textContent = `${interceptPct}%`;
  preventedTag.textContent = `${interceptPct}% prevented`;

  // In Reverse Mode (-10y), tally upstream source regions & average transit time!
  if (state.direction < 0 && active.length) {
    const groups = new Map();
    for (const d of active) {
      const reg = d.sourceRegion || classifySourceRegion(d.lon, d.lat, state.origin.outletLon, state.origin.outletLat);
      if (!groups.has(reg)) groups.set(reg, { count: 0, yrSum: 0 });
      const g = groups.get(reg);
      g.count += 1;
      g.yrSum += d.transitYears ?? state.simYears;
    }
    const ranked = [...groups.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 4);
    state.latestSources = ranked.map(([reg, g]) => ({
      region: reg,
      pct: Math.round((g.count / active.length) * 100),
      avgYr: (g.yrSum / g.count).toFixed(1),
    }));
    sourcesList.innerHTML = state.latestSources
      .map((s) => `
        <div class="source-bar-row">
          <div class="source-bar-top">
            <span>${s.region}</span>
            <span class="source-bar-meta">
              <span class="source-transit">~${s.avgYr}y</span>
              <strong>${s.pct}%</strong>
            </span>
          </div>
          <div class="source-track"><div class="source-fill" style="width:${s.pct}%"></div></div>
        </div>`)
      .join('');
  } else {
    state.latestSources = [];
  }

  const crossedKey = [...crossedIds].sort().join('|');
  if (crossedKey !== lastCrossedKey) {
    lastCrossedKey = crossedKey;
    const matched = WILDLIFE_ZONES.filter(wz => crossedIds.has(wz.name));
    state.latestCrossed = matched;
    if (!matched.length) {
      wildlifeList.innerHTML = `<span class="muted-small">Click any of the ${WILDLIFE_ZONES.length} marine sanctuaries on the map or let the plume drift to inspect affected wildlife.</span>`;
    } else {
      wildlifeList.innerHTML = '';
      matched.forEach((wz) => {
        const thumbs = wz.species
          .map(k => `<img src="${SPECIES_DB[k].photo}" alt="${SPECIES_DB[k].name}" />`)
          .join('');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wildlife-chip';
        btn.innerHTML = `
          <div>
            <strong>${wz.name}</strong>
            <span>${wz.species.length} species affected · inspect</span>
          </div>
          <div class="thumb-stack">${thumbs}</div>`;
        btn.addEventListener('click', () => openHabitatInspector(wz, true));
        wildlifeList.appendChild(btn);
      });
    }
  }
}

// --- Generate City-Specific Community & Municipal Watershed Action Brief ---
function openActionBriefModal() {
  const pCfg = PLASTIC_TYPES[state.plasticKey];
  const interceptPct = Math.round(computeInterceptRate() * 100);
  const activeFixes = [];
  if (fixInterceptor.checked) activeFixes.push('River Mouth Interceptor (~78% capture)');
  if (fixBioswale.checked) activeFixes.push('Storm-Drain Bioswales & Filters (~62% microfiber/tire capture)');
  if (fixPolicy.checked) activeFixes.push('Single-Use Bottle Swap (~45% source cut)');

  const modeTitle = state.direction < 0 ? 'Beach Trash Origins Brief' : 'Downstream Plastic Trajectory Brief';
  briefModalTitle.textContent = `${state.origin.name} — ${modeTitle}`;

  briefSummaryGrid.innerHTML = `
    <div class="brief-stat"><span>Watershed Outlet</span><strong>${state.origin.river}</strong></div>
    <div class="brief-stat"><span>Debris Tracked</span><strong>${pCfg.name} (${statDist.textContent})</strong></div>
    <div class="brief-stat"><span>Upstream Capture</span><strong>${interceptPct}% prevented</strong></div>`;

  const lines = [
    `WATERSHED ACTION BRIEF: ${state.origin.name.toUpperCase()}`,
    `Outlet: ${state.origin.river} (${state.origin.outletLat.toFixed(2)}°, ${state.origin.outletLon.toFixed(2)}°)`,
    `Simulation: ${state.direction < 0 ? 'Reverse Beach-Trash Back-Track (−' : 'Forward Ocean Drift (+'}${state.simYears.toFixed(1)} yrs) · Material: ${pCfg.name}`,
    state.coastalWeather?.windKmh != null
      ? `Live Coastal Conditions: Wind ${Math.round(state.coastalWeather.windKmh)} km/h ${state.coastalWeather.compass}, Current ${Math.round(state.coastalWeather.cmS)} cm/s ${state.coastalWeather.curDir}`
      : `Modeled Outlet Current: ${Math.round(sampleCurrentSpeedCmS(state.origin.outletLon, state.origin.outletLat).cmS)} cm/s`,
    '',
  ];

  if (state.direction < 0 && state.latestSources.length) {
    lines.push('TOP ESTIMATED UPSTREAM TRASH CORRIDORS REACHING THIS COAST:');
    state.latestSources.forEach(s => lines.push(`  - ${s.region}: ${s.pct}% (~${s.avgYr} yr transit)`));
    lines.push('');
  } else {
    lines.push(`PROJECTED OCEAN IMPACT AT YEAR ${state.simYears.toFixed(1)}:`);
    lines.push(`  - Average Drift Distance: ${statDist.textContent} | Gyre Accumulation: ${statGyre.textContent}`);
    lines.push(`  - Estimated UV Fragmentation: ${statShards.textContent} micro-shards per item`);
    if (state.latestCrossed.length) {
      lines.push(`  - Marine Sanctuaries Crossed: ${state.latestCrossed.map(w => w.name).join(', ')}`);
    }
    lines.push('');
  }

  lines.push('RECOMMENDED LOCAL INTERVENTIONS:');
  if (activeFixes.length) {
    lines.push(`  Selected package prevents ~${interceptPct}% of plastic from entering open-ocean currents:`);
    activeFixes.forEach(f => lines.push(`  - ${f}`));
  } else {
    lines.push('  - Pair a floating River Mouth Interceptor with Storm-Drain Bioswales to cut outflow by 80%+ before it reaches open ocean.');
  }
  lines.push('');
  lines.push('Generated via Drift Global Ocean Plastic Atlas (Natural Earth 50m + Open-Meteo + iNaturalist).');

  briefTextOutput.value = lines.join('\n');
  copyBriefBtn.textContent = 'Copy Brief Text';
  briefModal.classList.remove('hidden');
}

// --- Render 60 FPS Daylight Oceanographic Atlas ---
function drawFrame(dtSec) {
  const w = state.width;
  const h = state.height;
  const b = state.mapBox;

  const damp = 1 - Math.exp(-9 * dtSec);
  state.zoom += (state.goalZoom - state.zoom) * damp;
  state.panX += (state.goalPanX - state.panX) * damp;
  state.panY += (state.goalPanY - state.panY) * damp;

  // 1. Update crisp white ocean current streamlines on trailCanvas
  if (state.showCurrents) {
    trailCtx.globalCompositeOperation = 'destination-out';
    trailCtx.fillStyle = 'rgba(0, 0, 0, 0.11)';
    trailCtx.fillRect(0, 0, w, h);
    trailCtx.globalCompositeOperation = 'source-over';

    trailCtx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    trailCtx.lineWidth = 1.05;
    trailCtx.beginPath();

    const stepYr = dtSec * 0.14;
    for (const p of state.ambient) {
      const [x0, y0] = lonLatToWorld(p.lon, p.lat);
      const [u, v] = sampleOceanCurrent(p.lon, p.lat);
      p.lon += u * stepYr;
      p.lat += v * stepYr;
      p.age++;
      if (p.lon > 180) p.lon -= 360;
      if (p.lon < -180) p.lon += 360;
      if (p.age > p.maxAge || isLand(p.lon, p.lat) || Math.abs(p.lat) > 74) {
        Object.assign(p, spawnAmbientParticle());
        continue;
      }
      const [x1, y1] = lonLatToWorld(p.lon, p.lat);
      if (Math.abs(x1 - x0) < b.w * 0.4) {
        trailCtx.moveTo(x0, y0);
        trailCtx.lineTo(x1, y1);
      }
    }
    trailCtx.stroke();
  }

  // 2. Daylight Atlas Backdrop
  ctx.fillStyle = '#ddebf3';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(state.zoom, state.zoom);

  // Full-globe sunlit bathymetric ocean rectangle
  const oceanGrad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  oceanGrad.addColorStop(0, '#a6cde3');
  oceanGrad.addColorStop(0.5, '#7cb2d4');
  oceanGrad.addColorStop(1, '#9ac4de');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(b.x, b.y, b.w, b.h);

  // Subtle atlas border & graticule
  ctx.strokeStyle = 'rgba(21, 37, 51, 0.10)';
  ctx.lineWidth = 1 / state.zoom;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = lonLatToWorld(0, lat);
    ctx.beginPath(); ctx.moveTo(b.x, y); ctx.lineTo(b.x + b.w, y); ctx.stroke();
  }
  for (let lon = -150; lon <= 150; lon += 30) {
    const [x] = lonLatToWorld(lon, 0);
    ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x, b.y + b.h); ctx.stroke();
  }

  if (state.showCurrents) {
    ctx.drawImage(trailCanvas, 0, 0, w, h);

    // Classic National-Geographic Italic Ocean Current Labels
    ctx.save();
    ctx.font = `italic 600 ${Math.max(6.2, 8.2 / Math.sqrt(state.zoom))}px Georgia, serif`;
    ctx.fillStyle = 'rgba(21, 52, 74, 0.50)';
    ctx.textAlign = 'center';
    for (const cur of CURRENT_LABELS) {
      const [lx, ly] = lonLatToWorld(cur.lon, cur.lat);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate((cur.angle * Math.PI) / 180);
      ctx.fillText(cur.name, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // 3. 5 Ocean Gyre Convergence Zones
  if (state.showGyres) {
    for (const g of GYRE_CENTERS) {
      const [gx, gy] = lonLatToWorld(g.lon, g.lat);
      const rx = (g.radiusLon / 360) * b.w * 1.25;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, rx);
      grad.addColorStop(0, 'rgba(217, 72, 38, 0.24)');
      grad.addColorStop(0.55, 'rgba(217, 72, 38, 0.08)');
      grad.addColorStop(1, 'rgba(217, 72, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(gx, gy, rx, 0, Math.PI * 2); ctx.fill();

      ctx.font = `700 ${Math.max(6.5, 8.8 / Math.sqrt(state.zoom))}px -apple-system, sans-serif`;
      ctx.fillStyle = 'rgba(138, 38, 18, 0.78)';
      ctx.textAlign = 'center';
      ctx.fillText(g.name.toUpperCase(), gx, gy + 3 / state.zoom);
    }
  }

  // 4. High-Resolution Natural Earth 50m Landmasses + Major World Rivers
  if (state.geoReady) {
    ctx.drawImage(landCache, b.x, b.y, b.w, b.h);
  }

  // 5. All 15 Marine Wildlife Sanctuary Rings
  if (state.showWildlife) {
    for (const wz of WILDLIFE_ZONES) {
      const [wx, wy] = lonLatToWorld(wz.lon, wz.lat);
      const r = (wz.r / 360) * b.w;
      const isSel = state.selectedHabitat?.id === wz.id;
      ctx.strokeStyle = isSel ? 'rgba(13, 110, 122, 0.95)' : 'rgba(13, 110, 122, 0.45)';
      ctx.lineWidth = (isSel ? 2.2 : 1.1) / state.zoom;
      ctx.setLineDash([3.5 / state.zoom, 3.5 / state.zoom]);
      ctx.beginPath(); ctx.arc(wx, wy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isSel ? '#0d6e7a' : '#ffffff';
      ctx.strokeStyle = '#0d6e7a';
      ctx.lineWidth = 1.5 / state.zoom;
      ctx.beginPath(); ctx.arc(wx, wy, 3.4 / Math.sqrt(state.zoom), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // 6. Inland River Vector + Origin Pin
  const [cx, cy] = lonLatToWorld(state.origin.clickLon, state.origin.clickLat);
  const [ox, oy] = lonLatToWorld(state.origin.outletLon, state.origin.outletLat);
  if (Math.hypot(ox - cx, oy - cy) > 3) {
    ctx.strokeStyle = '#0d6e7a';
    ctx.lineWidth = 2 / state.zoom;
    ctx.setLineDash([4 / state.zoom, 3 / state.zoom]);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ox, oy); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = '#0d6e7a';
  ctx.beginPath(); ctx.arc(cx, cy, 4.5 / Math.sqrt(state.zoom), 0, Math.PI * 2); ctx.fill();

  if (fixInterceptor.checked || fixBioswale.checked || fixPolicy.checked) {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.2 / state.zoom;
    ctx.beginPath(); ctx.arc(ox, oy, 10 / Math.sqrt(state.zoom), 0, Math.PI * 2); ctx.stroke();
  }

  // 7. Step & Draw Plastic Drifters + Visibly Intercepted Particles at Source
  const pCfg = PLASTIC_TYPES[state.plasticKey];
  if (state.playing && state.drifters.length && state.simYears < 10.0) {
    const dtYr = dtSec * 0.42 * state.speedMult;
    state.simYears = Math.min(10.0, state.simYears + dtYr);
    for (const d of state.drifters) {
      stepDrifter(d, dtYr, pCfg.windage, state.direction, state.origin.outletLon, state.origin.outletLat, state.simYears);
    }
    updateTelemetry();
  }

  const activeColor = state.direction < 0 ? '#0d6e7a' : pCfg.color;
  for (const d of state.drifters) {
    if (d.intercepted) {
      const [ix, iy] = lonLatToWorld(d.trapLon, d.trapLat);
      ctx.fillStyle = 'rgba(21, 128, 61, 0.72)';
      ctx.beginPath();
      ctx.arc(ix, iy, 2.2 / Math.sqrt(state.zoom), 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    if (d.trail.length > 1) {
      ctx.strokeStyle = activeColor + '4a';
      ctx.lineWidth = 1.3 / Math.sqrt(state.zoom);
      ctx.beginPath();
      for (let i = 0; i < d.trail.length; i++) {
        const [tx, ty] = lonLatToWorld(d.trail[i][0], d.trail[i][1]);
        if (i === 0) ctx.moveTo(tx, ty);
        else {
          const [px] = lonLatToWorld(d.trail[i - 1][0], d.trail[i - 1][1]);
          if (Math.abs(tx - px) < b.w * 0.4) ctx.lineTo(tx, ty);
          else ctx.moveTo(tx, ty);
        }
      }
      ctx.stroke();
    }
    const [dx, dy] = lonLatToWorld(d.lon, d.lat);
    ctx.fillStyle = d.beached ? '#d94826' : activeColor;
    ctx.beginPath();
    ctx.arc(dx, dy, (d.beached ? 3.1 : 2.6) / Math.sqrt(state.zoom), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function loop(ts) {
  const dtSec = Math.min(0.05, (ts - state.lastTs) / 1000);
  state.lastTs = ts;
  drawFrame(dtSec);
  requestAnimationFrame(loop);
}

// --- Pointer Zoom, Pan, Hover Telemetry & Click ---
let dragging = false, moved = false, lastX = 0, lastY = 0;

canvas.addEventListener('pointerdown', (e) => {
  dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  if (dragging) {
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) > 4) moved = true;
    lastX = e.clientX; lastY = e.clientY;
    if (state.goalZoom > 1.01) {
      const [cx, cy] = clampPan(state.goalPanX + dx, state.goalPanY + dy, state.goalZoom);
      state.goalPanX = cx;
      state.goalPanY = cy;
    }
    mapTooltip.classList.add('hidden');
    return;
  }

  // Live hover telemetry tooltip (sanctuary preview or live ocean current readout)
  if (!state.geoReady) return;
  if (state.showWildlife) {
    for (const wz of WILDLIFE_ZONES) {
      const [hx, hy] = lonLatToScreen(wz.lon, wz.lat);
      if (Math.hypot(sx - hx, sy - hy) < 18) {
        mapTooltip.innerHTML = `<strong>${wz.name}</strong><span>${wz.region} · ${wz.species.length} species · Click for photos</span>`;
        mapTooltip.style.left = `${Math.min(state.width - 230, sx + 14)}px`;
        mapTooltip.style.top = `${Math.max(12, sy - 42)}px`;
        mapTooltip.classList.remove('hidden');
        return;
      }
    }
  }

  const [lon, lat] = screenToLonLat(sx, sy);
  if (!isLand(lon, lat) && sx >= state.mapBox.x && sx <= state.mapBox.x + state.mapBox.w) {
    const { cmS, kmDay, compass } = sampleCurrentSpeedCmS(lon, lat);
    const { gyre } = nearestGyre(lon, lat);
    const latStr = `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
    mapTooltip.innerHTML = `<strong>${latStr}, ${lonStr}</strong><span>Current: ${Math.round(cmS)} cm/s (${kmDay.toFixed(1)} km/day) ${compass}<br/>Basin: ${gyre.name}</span>`;
    mapTooltip.style.left = `${Math.min(state.width - 245, sx + 14)}px`;
    mapTooltip.style.top = `${Math.max(12, sy - 48)}px`;
    mapTooltip.classList.remove('hidden');
  } else {
    mapTooltip.classList.add('hidden');
  }
});

canvas.addEventListener('pointerleave', () => {
  mapTooltip.classList.add('hidden');
});

canvas.addEventListener('pointerup', (e) => {
  dragging = false;
  if (moved) return;
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  if (state.showWildlife) {
    for (const wz of WILDLIFE_ZONES) {
      const [hx, hy] = lonLatToScreen(wz.lon, wz.lat);
      if (Math.hypot(sx - hx, sy - hy) < 22) {
        openHabitatInspector(wz, true);
        return;
      }
    }
  }

  const [lon, lat] = screenToLonLat(sx, sy);
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  releasePlume(lon, lat);
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;
  const factor = e.deltaY < 0 ? 1.22 : 0.82;
  const nextZ = Math.min(5.5, Math.max(1.0, state.goalZoom * factor));
  const wx = (mx - state.goalPanX) / state.goalZoom;
  const wy = (my - state.goalPanY) / state.goalZoom;
  state.goalZoom = nextZ;
  const [cx, cy] = clampPan(mx - wx * nextZ, my - wy * nextZ, nextZ);
  state.goalPanX = cx;
  state.goalPanY = cy;
}, { passive: false });

canvas.addEventListener('dblclick', resetView);

// --- UI Setup ---
function renderCitySuggestions() {
  citySuggestions.innerHTML = CITY_CATALOG
    .map(c => `<option value="${c.name}"></option>`)
    .join('');
}

function renderPresets() {
  presetStrip.innerHTML = '';
  PRESET_CITIES.slice(0, 5).forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn' + (idx === 0 ? ' active' : '');
    btn.textContent = c.name.split(',')[0];
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b === btn));
      resetView();
      releasePlume(c.lon, c.lat, c.name, c.river, c.outlet);
    });
    presetStrip.appendChild(btn);
  });
}

function renderPlastics() {
  plasticGrid.innerHTML = '';
  Object.entries(PLASTIC_TYPES).forEach(([key, cfg]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plastic-btn' + (state.plasticKey === key ? ' active' : '');
    btn.innerHTML = `<span class="p-dot" style="background:${cfg.color}"></span>${cfg.name}`;
    btn.addEventListener('click', () => {
      state.plasticKey = key;
      document.querySelectorAll('.plastic-btn').forEach(b => b.classList.toggle('active', b === btn));
      plasticNote.textContent = cfg.note;
      releasePlume(state.origin.clickLon, state.origin.clickLat, state.origin.name, state.origin.river, [state.origin.outletLon, state.origin.outletLat]);
    });
    plasticGrid.appendChild(btn);
  });
  plasticNote.textContent = PLASTIC_TYPES[state.plasticKey].note;
}

searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = citySearchInput.value.trim();
  if (!q) return;

  // 1. Check instant 40+ local city & river catalog first
  const local = matchLocalCity(q);
  if (local) {
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    resetView();
    releasePlume(local.lon, local.lat, local.name, local.river, local.outlet);
    return;
  }

  // 2. Fall back to live OpenStreetMap Nominatim global geocoder
  searchSubmitBtn.textContent = 'Finding...';
  searchSubmitBtn.disabled = true;
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
    const arr = await r.json();
    if (arr.length) {
      const lon = Number(arr[0].lon), lat = Number(arr[0].lat);
      const label = arr[0].display_name.split(',').slice(0, 2).join(',');
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      resetView();
      releasePlume(lon, lat, label);
    }
  } catch {
    // offline or rate-limited
  } finally {
    searchSubmitBtn.textContent = 'Trace';
    searchSubmitBtn.disabled = false;
  }
});

[fixInterceptor, fixBioswale, fixPolicy].forEach(cb => {
  cb.addEventListener('change', () => {
    releasePlume(state.origin.clickLon, state.origin.clickLat, state.origin.name, state.origin.river, [state.origin.outletLon, state.origin.outletLat]);
  });
});

modeForwardBtn.addEventListener('click', () => {
  state.direction = 1;
  modeForwardBtn.classList.add('active');
  modeReverseBtn.classList.remove('active');
  releasePlume(state.origin.clickLon, state.origin.clickLat, state.origin.name, state.origin.river, [state.origin.outletLon, state.origin.outletLat]);
});
modeReverseBtn.addEventListener('click', () => {
  state.direction = -1;
  modeReverseBtn.classList.add('active');
  modeForwardBtn.classList.remove('active');
  releasePlume(state.origin.clickLon, state.origin.clickLat, state.origin.name, state.origin.river, [state.origin.outletLon, state.origin.outletLat]);
});

yearScrubber.addEventListener('input', () => {
  state.playing = false;
  playPauseBtn.textContent = 'Play';
  scrubToYear(parseFloat(yearScrubber.value));
});

closeHabitatBtn.addEventListener('click', () => {
  habitatCard.classList.add('hidden');
  state.selectedHabitat = null;
});
playPauseBtn.addEventListener('click', () => {
  state.playing = !state.playing;
  playPauseBtn.textContent = state.playing ? 'Pause' : 'Play';
});
speedBtn.addEventListener('click', () => {
  state.speedMult = state.speedMult === 1 ? 3 : 1;
  speedBtn.textContent = `${state.speedMult}× Speed`;
});
relaunchBtn.addEventListener('click', () => {
  releasePlume(state.origin.clickLon, state.origin.clickLat, state.origin.name, state.origin.river, [state.origin.outletLon, state.origin.outletLat]);
});
resetViewBtn.addEventListener('click', resetView);
layerCurrents.addEventListener('click', () => {
  state.showCurrents = !state.showCurrents;
  layerCurrents.classList.toggle('active', state.showCurrents);
});
layerGyres.addEventListener('click', () => {
  state.showGyres = !state.showGyres;
  layerGyres.classList.toggle('active', state.showGyres);
});
layerWildlife.addEventListener('click', () => {
  state.showWildlife = !state.showWildlife;
  layerWildlife.classList.toggle('active', state.showWildlife);
});

// Action Brief Modal controls
openBriefBtn.addEventListener('click', openActionBriefModal);
closeBriefBtn.addEventListener('click', () => briefModal.classList.add('hidden'));
briefModal.addEventListener('click', (e) => {
  if (e.target === briefModal) briefModal.classList.add('hidden');
});
copyBriefBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(briefTextOutput.value);
    copyBriefBtn.textContent = 'Copied!';
    setTimeout(() => { copyBriefBtn.textContent = 'Copy Brief Text'; }, 1800);
  } catch {
    briefTextOutput.select();
    document.execCommand('copy');
    copyBriefBtn.textContent = 'Copied!';
  }
});
printBriefBtn.addEventListener('click', () => window.print());

// Boot
(async () => {
  const geo = await loadWorldGeo();
  renderHighResLandCache(geo);
  state.geoReady = true;
  initAmbientFlow();
  renderCitySuggestions();
  renderPresets();
  renderPlastics();
  releasePlume(PRESET_CITIES[0].lon, PRESET_CITIES[0].lat, PRESET_CITIES[0].name, PRESET_CITIES[0].river, PRESET_CITIES[0].outlet);
  requestAnimationFrame(loop);
})();
