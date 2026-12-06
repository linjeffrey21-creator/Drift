// Drift — High-Resolution Physical Bathymetry & Shaded-Relief Topographic Atlas Renderer
// Pre-renders a 2400x1200 sunlit oceanographic relief map (abyssal basins, mid-ocean ridges,
// deep trenches, turquoise 200m/2000m continental shelves, biome-tinted shaded continents & 15 rivers)
// so runtime zooming, panning, and 60 FPS particle advection stay silky smooth.

import { MAJOR_RIVERS, BATHYMETRY_RIDGES, BATHYMETRY_TRENCHES } from './world-geo.js';

// Fast deterministic 2D value noise for subtle realistic ocean-floor & terrain relief texture
function hash2(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y) {
  return (
    0.55 * smoothNoise(x, y) +
    0.30 * smoothNoise(x * 2.13 + 7.1, y * 2.13 + 3.4) +
    0.15 * smoothNoise(x * 4.41 + 13.7, y * 4.41 + 9.2)
  );
}

// Generate a lightweight 600x300 procedural relief grain canvas scaled smoothly onto 2400x1200
function createReliefGrain(w, h, mode) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const gctx = c.getContext('2d');
  const img = gctx.createImageData(w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    const lat = 90 - (y / h) * 180;
    const absLat = Math.abs(lat);
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const nx = (x / w) * 26.0;
      const ny = (y / h) * 13.0;
      const n = fbm(nx, ny);
      const nDx = fbm(nx + 0.16, ny) - n;
      const nDy = fbm(nx, ny + 0.16) - n;
      // Classic NW-sunlight cartographic hillshade
      const shade = Math.max(-1, Math.min(1, (-nDx * 3.8 - nDy * 3.8)));

      if (mode === 'ocean') {
        // Sunlit physical bathymetric blue: richer mid-latitude basins, pale polar/equatorial sheen
        const latFactor = Math.cos((absLat / 90) * (Math.PI * 0.45));
        const baseR = 112 + (1 - latFactor) * 42 + shade * 14 + (n - 0.5) * 16;
        const baseG = 168 + (1 - latFactor) * 34 + shade * 16 + (n - 0.5) * 14;
        const baseB = 204 + (1 - latFactor) * 22 + shade * 12 + (n - 0.5) * 12;
        d[idx]     = Math.max(0, Math.min(255, baseR));
        d[idx + 1] = Math.max(0, Math.min(255, baseG));
        d[idx + 2] = Math.max(0, Math.min(255, baseB));
        d[idx + 3] = 255;
      } else {
        // Warm National-Geographic shaded-relief continents (biome-aware tinting by latitude)
        let r = 232, g = 226, b = 211;
        if (absLat > 64) {
          // Polar ice / tundra parchment
          r = 238; g = 240; b = 237;
        } else if (absLat > 16 && absLat < 34) {
          // Subtropical arid belt (subtle warm sand-ochre)
          r = 235; g = 224; b = 199;
        } else if (absLat <= 16) {
          // Tropical lush sage-tinted parchment
          r = 216; g = 226; b = 204;
        } else {
          // Temperate olive-parchment
          r = 224; g = 228; b = 212;
        }
        // Subtle hillshade relief + highland ridge darkening
        const hill = shade * 24 + (n - 0.5) * 16;
        d[idx]     = Math.max(0, Math.min(255, r + hill));
        d[idx + 1] = Math.max(0, Math.min(255, g + hill * 0.96));
        d[idx + 2] = Math.max(0, Math.min(255, b + hill * 0.88));
        d[idx + 3] = 255;
      }
    }
  }
  gctx.putImageData(img, 0, 0);
  return c;
}

export function buildAtlasCaches(geojson) {
  const W = 2400;
  const H = 1200;

  // 1. Physical Bathymetric Ocean Cache
  const oceanCanvas = document.createElement('canvas');
  oceanCanvas.width = W;
  oceanCanvas.height = H;
  const octx = oceanCanvas.getContext('2d');

  const oceanGrain = createReliefGrain(480, 240, 'ocean');
  octx.imageSmoothingEnabled = true;
  octx.drawImage(oceanGrain, 0, 0, W, H);

  // Subtle Mid-Ocean Ridge sunlit elevation glows
  octx.save();
  octx.lineCap = 'round';
  octx.lineJoin = 'round';
  for (const ridge of BATHYMETRY_RIDGES) {
    octx.beginPath();
    ridge.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      if (idx === 0) octx.moveTo(x, y);
      else octx.lineTo(x, y);
    });
    octx.strokeStyle = 'rgba(182, 224, 242, 0.28)';
    octx.lineWidth = 26;
    octx.stroke();
    octx.strokeStyle = 'rgba(210, 238, 250, 0.22)';
    octx.lineWidth = 8;
    octx.stroke();
  }

  // Deep Ocean Trenches (subtle dark abyssal indigo seams)
  for (const trench of BATHYMETRY_TRENCHES) {
    octx.beginPath();
    trench.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      if (idx === 0) octx.moveTo(x, y);
      else octx.lineTo(x, y);
    });
    octx.strokeStyle = 'rgba(34, 78, 114, 0.34)';
    octx.lineWidth = 10;
    octx.stroke();
  }
  octx.restore();

  // 2. Shaded-Relief Landmass + Turquoise Continental Shelf + 15 Rivers Cache
  const landCanvas = document.createElement('canvas');
  landCanvas.width = W;
  landCanvas.height = H;
  const lctx = landCanvas.getContext('2d');

  const traceLand = (ctx) => {
    ctx.beginPath();
    for (const feat of geojson.features) {
      const geom = feat.geometry;
      const polys =
        geom.type === 'Polygon'
          ? [geom.coordinates]
          : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];
      for (const poly of polys) {
        for (const ring of poly) {
          ring.forEach(([lon, lat], idx) => {
            const x = ((lon + 180) / 360) * W;
            const y = ((90 - lat) / 180) * H;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.closePath();
        }
      }
    }
  };

  // Outer 2000m continental slope turquoise glow
  traceLand(lctx);
  lctx.save();
  lctx.shadowColor = 'rgba(168, 224, 234, 0.85)';
  lctx.shadowBlur = 32;
  lctx.fillStyle = '#c8ecf2';
  lctx.fill();
  lctx.restore();

  // Inner 200m shallow coastal shelf halo
  traceLand(lctx);
  lctx.save();
  lctx.shadowColor = 'rgba(218, 246, 249, 0.96)';
  lctx.shadowBlur = 11;
  lctx.fillStyle = '#e5e0d4';
  lctx.fill();
  lctx.restore();

  // Clip shaded-relief terrain grain inside Natural Earth 50m coastlines
  const landGrain = createReliefGrain(540, 270, 'land');
  lctx.save();
  traceLand(lctx);
  lctx.clip();
  lctx.imageSmoothingEnabled = true;
  lctx.drawImage(landGrain, 0, 0, W, H);

  // Draw 15 major plastic-carrying river arteries inside continents
  lctx.strokeStyle = 'rgba(54, 122, 166, 0.66)';
  lctx.lineWidth = 1.85;
  lctx.lineCap = 'round';
  lctx.lineJoin = 'round';
  for (const riv of MAJOR_RIVERS) {
    lctx.beginPath();
    riv.pts.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      if (idx === 0) lctx.moveTo(x, y);
      else lctx.lineTo(x, y);
    });
    lctx.stroke();
  }
  lctx.restore();

  // Crisp cartographic shoreline contour
  traceLand(lctx);
  lctx.strokeStyle = '#6f8794';
  lctx.lineWidth = 1.35;
  lctx.stroke();

  return { oceanCanvas, landCanvas };
}
