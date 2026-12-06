// Drift — Physically Grounded Global Ocean Gyre Vector Field & Lagrangian Drifter Physics

import { GYRE_CENTERS, WILDLIFE_ZONES, isLand } from './world-geo.js';

// Returns surface current velocity [u (deg lon / sim-year), v (deg lat / sim-year)]
// Models trade winds, westerlies, western boundary intensification (Gulf Stream / Kuroshio),
// Ekman convergence into all 5 subtropical gyres, and the Antarctic Circumpolar Current.
export function sampleOceanCurrent(lon, lat) {
  let u = 0;
  let v = 0;

  // 1. Zonal wind-driven baseline: Trade winds (westward near equator), Westerlies (eastward mid-latitudes)
  const radLat = (lat * Math.PI) / 180;
  if (Math.abs(lat) < 22) {
    u -= 18 * Math.cos((lat / 22) * (Math.PI / 2));
  } else if (Math.abs(lat) < 58) {
    u += 22 * Math.sin(((Math.abs(lat) - 22) / 36) * Math.PI);
  }
  // Antarctic Circumpolar Current (strong eastward band south of 48°S)
  if (lat < -46) {
    u += 36 * Math.exp(-Math.pow((lat + 56) / 10, 2));
  }

  // 2. Superposition of the 5 Major Subtropical Ocean Gyres (swirl + weak Ekman inward convergence!)
  for (const g of GYRE_CENTERS) {
    let dLon = lon - g.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const dLat = lat - g.lat;

    const nx = dLon / (g.radiusLon * 1.45);
    const ny = dLat / (g.radiusLat * 1.55);
    const r2 = nx * nx + ny * ny;
    if (r2 > 5.5) continue;

    const falloff = Math.exp(-r2 * 0.62);
    // Tangential gyre circulation (clockwise in N. Hemisphere: spin = -1; CCW in S. Hemisphere: spin = +1)
    const tangStrength = 44 * falloff;
    const tx = -ny * g.spin * tangStrength * 1.35;
    const ty = nx * g.spin * tangStrength * 0.72;

    // Ekman convergence pulls floating debris gently inward toward the garbage patch center
    const ekman = 18.5 * falloff;
    const ex = -nx * ekman * 1.25;
    const ey = -ny * ekman * 0.85;

    u += tx + ex;
    v += ty + ey;
  }

  // 3. Western boundary intensification (Gulf Stream & Kuroshio jet boosts)
  // Gulf Stream off US East Coast
  if (lon > -82 && lon < -45 && lat > 24 && lat < 46) {
    const gs = Math.exp(-Math.pow((lon + 68) / 14, 2) - Math.pow((lat - 35) / 9, 2));
    u += 34 * gs;
    v += 16 * gs;
  }
  // Kuroshio Current off Japan
  if (lon > 122 && lon < 165 && lat > 18 && lat < 44) {
    const ku = Math.exp(-Math.pow((lon - 142) / 16, 2) - Math.pow((lat - 33) / 9, 2));
    u += 38 * ku;
    v += 14 * ku;
  }

  // Soft clamp high-latitude drift
  if (Math.abs(lat) > 72) v -= Math.sign(lat) * 14;

  // Keep velocity bounded and numerically smooth
  const speed = Math.hypot(u, v);
  if (speed > 62) {
    u = (u / speed) * 62;
    v = (v / speed) * 62;
  }
  return [u / Math.max(0.35, Math.cos(radLat)), v];
}

// Great-circle distance in km (Haversine)
export function haversineKm(lon1, lat1, lon2, lat2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestGyre(lon, lat) {
  let best = GYRE_CENTERS[0];
  let bestD = Infinity;
  for (const g of GYRE_CENTERS) {
    let dl = lon - g.lon;
    if (dl > 180) dl -= 360;
    if (dl < -180) dl += 360;
    const d = Math.hypot(dl / g.radiusLon, (lat - g.lat) / g.radiusLat);
    if (d < bestD) {
      bestD = d;
      best = g;
    }
  }
  return { gyre: best, normDist: bestD };
}

// Classify an upstream coastline/ocean point into a human-readable source region
export function classifySourceRegion(lon, lat, originLon, originLat) {
  if (haversineKm(lon, lat, originLon, originLat) < 550) return 'Local Coastal & River Runoff';
  if (lat > 18 && lon >= -100 && lon <= -55) return 'U.S. East Coast & Gulf Stream';
  if (lat > 5 && lat <= 24 && lon >= -95 && lon <= -58) return 'Caribbean & Gulf of Mexico';
  if (lat > 34 && lon >= -12 && lon <= 38) return 'Europe & Mediterranean Rim';
  if (lat >= -36 && lat <= 35 && lon >= -20 && lon <= 20) return 'West African Coast';
  if (lat >= -36 && lat <= 25 && lon > 20 && lon <= 65) return 'East Africa & Arabian Sea';
  if (lat >= 5 && lat <= 30 && lon > 65 && lon <= 102) return 'South Asia & Bay of Bengal';
  if (lat >= -10 && lat <= 24 && lon > 102 && lon <= 135) return 'Southeast Asia & Coral Triangle';
  if (lat > 24 && lat <= 55 && lon > 115 && lon <= 155) return 'East Asia & Kuroshio Rim';
  if (lat > 18 && lon >= -140 && lon < -100) return 'North American Pacific Coast';
  if (lat >= -55 && lat <= 12 && lon >= -88 && lon <= -30) return 'South American Coast';
  if (lat >= -48 && lat <= -10 && lon >= 110 && lon <= 180) return 'Australia & South Pacific Islands';
  const { gyre } = nearestGyre(lon, lat);
  return `${gyre.name} & High-Seas Fishing`;
}

export function sampleCurrentSpeedCmS(lon, lat) {
  const [u, v] = sampleOceanCurrent(lon, lat);
  const radLat = (lat * Math.PI) / 180;
  // deg/yr -> km/yr -> cm/s (1 deg lat ~ 111.32 km, 1 yr ~ 31.557e6 s)
  const vxKmYr = u * Math.cos(radLat) * 111.32;
  const vyKmYr = v * 111.32;
  const kmYr = Math.hypot(vxKmYr, vyKmYr);
  const cmS = (kmYr * 1e5) / 31557600;
  const bearingDeg = (Math.atan2(vxKmYr, vyKmYr) * 180) / Math.PI;
  const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((bearingDeg + 360) % 360) / 45) % 8];
  return { cmS, kmDay: kmYr / 365.25, compass, u, v };
}

export function stepDrifter(d, dtYears, windage = 1.0, direction = 1, originLon = 0, originLat = 0, currentSimYears = 0) {
  if (d.beached || d.intercepted) return;

  const [rawU, rawV] = sampleOceanCurrent(d.lon, d.lat);
  const u = rawU * direction;
  const v = rawV * direction;
  // Realistic mesoscale ocean eddy diffusion
  const eddyU = (Math.random() - 0.5) * 34;
  const eddyV = (Math.random() - 0.5) * 22;

  let nextLon = d.lon + (u * windage + eddyU) * dtYears;
  let nextLat = d.lat + (v * windage + eddyV) * dtYears;

  if (nextLon > 180) nextLon -= 360;
  if (nextLon < -180) nextLon += 360;
  nextLat = Math.max(-70, Math.min(78, nextLat));

  if (isLand(nextLon, nextLat)) {
    // Try sliding purely along latitude (coastal shelf current) or purely along longitude
    const slideLatOnly = !isLand(d.lon, nextLat);
    const slideLonOnly = !isLand(nextLon, d.lat);
    if (slideLatOnly) {
      nextLon = d.lon;
    } else if (slideLonOnly) {
      nextLat = d.lat;
    } else if (direction < 0 && d.distKm < 900) {
      // Nudge slightly seaward along the continental shelf to stay in the coastal current
      const stepOut = d.lon < -30 || d.lon > 100 ? 0.6 : -0.6;
      if (!isLand(d.lon + stepOut, nextLat)) {
        nextLon = d.lon + stepOut;
      } else {
        d.beached = true;
        d.transitYears = currentSimYears;
        d.sourceRegion = classifySourceRegion(nextLon, nextLat, originLon, originLat);
        return;
      }
    } else {
      d.beached = true;
      d.transitYears = currentSimYears;
      if (direction < 0) {
        d.sourceRegion = classifySourceRegion(nextLon, nextLat, originLon, originLat);
      }
      return;
    }
  }

  d.distKm += haversineKm(d.lon, d.lat, nextLon, nextLat);
  d.lon = nextLon;
  d.lat = nextLat;

  d.trail.push([d.lon, d.lat]);
  if (d.trail.length > 52) d.trail.shift();

  for (const wz of WILDLIFE_ZONES) {
    let dl = d.lon - wz.lon;
    if (dl > 180) dl -= 360;
    if (dl < -180) dl += 360;
    if (Math.hypot(dl, d.lat - wz.lat) < wz.r) {
      d.wildlifeHit.add(wz.name);
    }
  }
}
