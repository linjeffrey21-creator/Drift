// Drift — 3-Agent Physics-Grounded Watershed Intelligence Engine
// Orchestrates: (1) Oceanographic Transport Agent, (2) Marine & Coastal Safety Agent,
// (3) Municipal Intervention & Policy Planner Agent.
// Uses /api/analyze-watershed (Gemini API) when deployed, with instant physics-grounded fallback.

import { PLASTIC_TYPES, SPECIES_DB } from './world-geo.js';

export function buildAgentPayload(state, metrics) {
  const pCfg = PLASTIC_TYPES[state.plasticKey];
  const crossedSpecies = [];
  for (const wz of state.latestCrossed) {
    for (const spKey of wz.species) {
      const sp = SPECIES_DB[spKey];
      if (sp && !crossedSpecies.find(s => s.name === sp.name)) {
        crossedSpecies.push({ name: sp.name, status: sp.status, sanctuary: wz.name });
      }
    }
  }
  return {
    city: state.origin.name,
    river: state.origin.river,
    outlet: [Number(state.origin.outletLon.toFixed(2)), Number(state.origin.outletLat.toFixed(2))],
    mode: state.direction < 0 ? 'reverse_beach_origins' : 'forward_trajectory',
    simYears: Number(state.simYears.toFixed(1)),
    material: pCfg.name,
    materialKey: state.plasticKey,
    metrics,
    coastalWeather: state.coastalWeather,
    topSources: state.latestSources,
    crossedSanctuaries: state.latestCrossed.map(w => w.name),
    crossedSpecies: crossedSpecies.slice(0, 6),
    interventions: state.activeInterventions,
  };
}

// Deterministic, physics-grounded 3-agent synthesis (works offline/locally & as fallback)
function runPhysicsGroundedAgents(payload) {
  const { city, river, mode, simYears, material, materialKey, metrics, topSources, crossedSanctuaries, crossedSpecies, interventions, coastalWeather } = payload;

  // Agent 1: Oceanographic Transport Agent
  const topSource = topSources[0];
  const windNote = coastalWeather?.windKmh != null
    ? `Live coastal forcing at ${river} measures ${Math.round(coastalWeather.windKmh)} km/h ${coastalWeather.compass} winds` +
      (coastalWeather.waveM != null ? ` and ${coastalWeather.waveM.toFixed(1)} m swell.` : '.')
    : `Modeled surface current at ${river} moves at ~${Math.round(coastalWeather?.cmS || 18)} cm/s.`;

  const transportSummary = mode === 'reverse_beach_origins'
    ? topSource
      ? `Back-tracking ${simYears} years from ${city} traces ${topSource.pct}% of incoming ${material.toLowerCase()} to ${topSource.region} (~${topSource.avgYr} yr transit), spanning an average ${metrics.avgDist.toLocaleString()} km path. ${windNote}`
      : `Reverse advection from ${city} (${river}) is actively tracing upstream coastal and gyre corridors across ${metrics.avgDist.toLocaleString()} km. ${windNote}`
    : `Forward advection from ${city} (${river}) carries ${material.toLowerCase()} an average of ${metrics.avgDist.toLocaleString()} km over ${simYears} years, with ${metrics.gyrePct}% converging into subtropical gyre accumulation zones and UV weathering producing ~${metrics.shards.toLocaleString()}x micro-shards. ${windNote}`;

  // Agent 2: Marine & Coastal Safety Risk Agent
  const endangeredCount = crossedSpecies.filter(s => s.status.includes('Endangered')).length;
  const rawRisk = Math.min(
    98,
    Math.max(
      14,
      Math.round(
        32 +
        metrics.gyrePct * 0.32 +
        crossedSanctuaries.length * 11 +
        endangeredCount * 7 -
        metrics.interceptPct * 0.55
      )
    )
  );
  const riskBand = rawRisk >= 72 ? 'High Exposure' : rawRisk >= 45 ? 'Elevated' : 'Managed';
  const safetySummary = crossedSanctuaries.length
    ? `Safety Score ${rawRisk}/100 (${riskBand}). Plume intersects ${crossedSanctuaries.length} marine sanctuary zone${crossedSanctuaries.length > 1 ? 's' : ''} (${crossedSanctuaries.slice(0, 3).join(', ')}), exposing ${crossedSpecies.slice(0, 3).map(s => `${s.name} (${s.status})`).join(', ')} to surface ingestion and coastal food-web bioaccumulation.`
    : `Safety Score ${rawRisk}/100 (${riskBand}). Primary hazard is coastal shoreline accumulation and shellfish/forage-fish microplastic uptake near ${river} (~${metrics.shards.toLocaleString()}x UV micro-shards at year ${simYears}).`;

  // Agent 3: Municipal Intervention & Policy Planner Agent
  let recommendedStack = 'River Mouth Interceptor + Storm-Drain Bioswales';
  if (materialKey === 'bottle') recommendedStack = 'River Mouth Interceptor + Single-Use Bottle Swap';
  else if (materialKey === 'tire' || materialKey === 'microfiber') recommendedStack = 'Storm-Drain Bioswales & Microfiber Filters';
  else if (materialKey === 'ghostnet') recommendedStack = 'Port Gear Buyback + River Mouth Interceptor';

  const policySummary = metrics.interceptPct > 0
    ? `Current active controls intercept ${metrics.interceptPct}% of outbound debris at ${river} before open-ocean transport. Pairing ${recommendedStack} maximizes local shoreline safety and cuts downstream gyre loading.`
    : `No upstream capture is active yet. Deploying ${recommendedStack} at ${river} can intercept up to 80–91% of ${material.toLowerCase()} at the watershed boundary before it enters open-ocean currents.`;

  return {
    engine: 'Physics-Grounded Multi-Agent Pipeline',
    riskScore: rawRisk,
    riskBand,
    agents: [
      {
        id: 'transport',
        name: 'Oceanographic Transport Agent',
        role: 'Advection & Gyre Telemetry',
        summary: transportSummary,
      },
      {
        id: 'safety',
        name: 'Marine & Coastal Safety Agent',
        role: 'Ecosystem & Shoreline Hazard',
        summary: safetySummary,
      },
      {
        id: 'policy',
        name: 'Watershed Policy Planner Agent',
        role: 'Upstream Capture ROI',
        summary: policySummary,
      },
    ],
    limitation:
      'Surface-layer 2D advection models windage, western boundary jets, and subtropical Ekman convergence, but does not resolve vertical sinking/biofouling or sub-kilometer tidal eddies inside estuaries.',
  };
}

export async function runWatershedAgents(state, metrics) {
  const payload = buildAgentPayload(state, metrics);
  const isLocalStatic =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (!isLocalStatic) {
    try {
      const resp = await fetch('/api/analyze-watershed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && Array.isArray(data.agents) && data.agents.length === 3) {
          return data;
        }
      }
    } catch {
      // Fallback to physics-grounded agents
    }
  }
  return runPhysicsGroundedAgents(payload);
}
