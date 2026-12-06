# Drift

**Drop plastic anywhere on Earth, or search your beach to see where the trash washing ashore actually came from.**

Drift is a real-time 60 FPS physical oceanographic atlas and coastal safety simulator built on Natural Earth 1:50m coastlines, Lagrangian surface-current advection, live Open-Meteo marine weather, iNaturalist biodiversity records, and a physics-grounded 3-agent watershed intelligence pipeline.

## Key Features
- **Forward Drift (+10 Years):** Drop PET bottles, microfibers, ghost nets, or road tire dust anywhere on Earth (40+ instant-search coastal/watershed cities plus global OpenStreetMap Nominatim search) and track 10 years of ocean current transport, UV micro-shard fragmentation, and convergence into all 5 subtropical gyres.
- **Reverse Beach Trash Origins (-10 Years):** Switch to reverse advection to back-track where plastic washing onto your city's shoreline originates, complete with upstream corridor percentage bars, estimated transit times, and on-map source callout pills.
- **Physical Bathymetry and Shaded-Relief Atlas:** Pre-rendered 2400x1200 sunlit oceanographic relief canvas showing mid-ocean ridges, deep trenches, 200m/2000m turquoise continental shelves, biome-tinted shaded-relief continents, 15 major plastic-carrying rivers, ocean basin labels, and named currents.
- **Upstream Engineering Interventions:** Toggle a floating River Mouth Interceptor boom, Storm-Drain Bioswales, or a Single-Use Bottle Swap to visualize intercepted debris at the river mouth and quantify avoided gyre loading.
- **3-Agent Watershed Intelligence Pipeline:** Orchestrates an Oceanographic Transport Agent, a Marine and Coastal Safety Agent (0 to 100 hazard index), and a Watershed Policy Planner Agent (powered by Gemini 2.5 Flash via `/api/analyze-watershed` on Vercel with a deterministic physics-grounded client fallback).
- **15 Global Marine Sanctuaries:** Click any sanctuary ring to inspect 3 real iNaturalist-photographed species per habitat, IUCN status badges, and plastic exposure risks.

## Run Locally
```bash
python -m http.server 8092
# Open http://localhost:8092
```

## Deploy to Vercel (Optional Gemini 2.5 Flash Agents)
Deploy this repository directly to Vercel and set `GEMINI_API_KEY` in Environment Variables to enable live Gemini 2.5 Flash synthesis on `/api/analyze-watershed`. Without an API key, Drift automatically runs its deterministic physics-grounded 3-agent fallback with zero errors.

## Model Scope and Limitations
Drift models 2D surface-layer advection (trade winds, westerlies, western boundary intensification, Ekman convergence, and mesoscale eddy diffusion). It does not resolve 3D vertical sinking from biofouling or sub-kilometer tidal eddies inside estuaries.
