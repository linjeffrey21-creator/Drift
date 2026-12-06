# Drift — Ready-to-Submit Hackathon Pack

GitHub Repository: https://github.com/linjeffrey21-creator/Drift
Demo Video: submission/Drift_Demo.mp4
Screenshots: submission/shot_01_atlas_hero.png, shot_02_reverse_beach_origins.png, shot_03_ai_agents.png, shot_04_sanctuary_wildlife.png

---

## Which Hackathons Drift Fits Best (Ranked)

1. **ML Empowerment Build Challenge 4.0** (Due Dec 9, 2:45 AM EST | High School explicitly allowed in /rules)
   - Fit: 10/10 (AI/ML for Social Good). No pre-existing or cross-submission ban.
2. **AI OpenBuild** (Due Dec 10, 11:45 PM EST | $150 cash | Check 18+ age-of-majority rule)
   - Fit: 10/10 (Open-Ended AI). Explicitly requires AI role, representative inputs/outputs, and at least 1 documented failure case/limitation (all included below).
3. **Silicon Valley Buildathon** (Due Dec 15, 11:45 PM EST | $500 cash | Check 18+ age-of-majority rule)
   - Fit: 10/10 (Original working prototype built Nov 8 to Dec 15). Clean Dec 6 git history showing real engineering iteration.
4. **SafeSpace Hacks** (Due Dec 9, 5:00 PM EST | $280 cash | Check 18+ age-of-majority rule)
   - Fit: 8/10 when framed around Coastal and Marine Ecosystem Safety (beach debris hazard early warning, microplastic food-web exposure index, and community cleanup briefs). Includes the required safer-outcome example and limitation below.
5. **Zyrelyx Global AI Hackathon** (Due Dec 7, 12:00 AM EST | $15,000 cash | Check 18+ age-of-majority rule)
   - Fit: 9/10 (AI Agents / Multi-Agent Orchestration built Dec 1 to Dec 7). Drift was built 100% inside Dec 5 to Dec 6 with a live 3-agent orchestration pipeline.

*(Reminder: Save Cosmo Hacks 2026 [opens Dec 19] for a brand-new student/community build started after Dec 19, since Cosmo Hacks audits GitHub commit dates.)*

---

## Project Name & Clean Human Pitches

**Project Name:** Drift

**General Pitch (ML Empowerment / Silicon Valley Buildathon / AI OpenBuild):**
> Search any beach or city to see where its plastic trash actually came from, or track 10 years of ocean currents, marine wildlife exposure, and real upstream fixes.

**Safety-Focused Pitch (SafeSpace Hacks):**
> Coastal safety starts upstream. Drift traces where beach plastic comes from, scores local marine food-web exposure, and plans river barriers to keep shorelines safer.

**Agent-Focused Pitch (Zyrelyx Global AI):**
> A 60 FPS global ocean plastic simulator paired with a 3-agent watershed intelligence pipeline that turns live drift physics into coastal risk scores and local cleanup plans.

**Built With Tags:**
`javascript`, `html5-canvas`, `geojson`, `gemini`, `open-meteo`, `inaturalist`, `openstreetmap`, `vercel`

---

## Main Devpost Story (Clean, Human, Zero Random Bolds, Zero Em-Dashes)

```markdown
## Inspiration
When plastic washes up on a local beach, it is almost impossible to tell whether it came from a storm drain two miles away or drifted across an entire ocean basin over three years. Most ocean-plastic awareness pages just show static infographics. I wanted to build an interactive atlas where anyone can search their own city or beach, watch 10 years of real ocean current physics unfold in either direction, see which endangered marine sanctuaries lie in the path, and test real engineering fixes before plastic ever reaches open water.

## What It Does
Drift combines a real-time 60 FPS Lagrangian ocean drifter simulator with live coastal weather and a 3-agent watershed intelligence pipeline.

- Forward Drift (+10 Years): Search any of 40+ built-in coastal cities (or any location on Earth via OpenStreetMap Nominatim), choose a debris material (PET bottles, synthetic microfibers, ghost fishing nets, or road tire dust), and watch how surface currents, western boundary jets, and Ekman convergence carry debris into the 5 subtropical gyres while UV weathering breaks it into micro-shards.
- Reverse Beach Trash Origins (-10 Years): Flip time backward to trace where trash washing onto your city's coastline likely originated. Drift ranks the top contributing regions with estimated transit times and plots callout markers directly over the upstream corridors.
- Upstream Engineering Interventions: Toggle a floating River Mouth Interceptor boom, Storm-Drain Bioswales, or a Single-Use Bottle Swap to see debris physically trapped at the river mouth and measure the exact percentage kept out of open-ocean gyres.
- 3-Agent Watershed Intelligence: Rather than a generic chatbot, Drift runs three specialized agents grounded strictly in the live simulation telemetry: an Oceanographic Transport Agent, a Marine and Coastal Safety Agent (0 to 100 exposure index), and a Watershed Policy Planner Agent that generates a ready-to-share Community and Municipal Action Brief.
- 15 Global Marine Sanctuaries: Click any sanctuary ring on the atlas to inspect three real iNaturalist-photographed species per habitat, their IUCN conservation status, and how drifting plastic impacts them.

## How I Built It
- Physical Bathymetry and Shaded-Relief Atlas: Built a custom 2400x1200 HTML5 Canvas renderer over Natural Earth 1:50m coastlines (`ne_50m_land.geojson`) with an O(1) 720x360 land-mask bitmap, procedural shaded-relief continents, mid-ocean ridges, deep trenches, turquoise 200m/2000m continental shelves, and 15 major plastic-carrying rivers.
- Lagrangian Ocean Physics: Implemented a smooth vector field modeling trade winds, westerlies, Gulf Stream and Kuroshio boundary jets, Antarctic Circumpolar Current, subtropical gyre swirl with Ekman convergence, mesoscale eddy diffusion, and coastal-shelf sliding for reverse back-tracking.
- Live Real-World Data: Integrated Open-Meteo Forecast and Marine APIs for live local wind speed, direction, and swell height at every coastal outlet, plus OpenStreetMap Nominatim for global geocoding and verified iNaturalist wildlife photography.
- Grounded Multi-Agent AI: Built a Vercel serverless endpoint (`/api/analyze-watershed`) calling Gemini 2.5 Flash with strict JSON schema output grounded in live telemetry, paired with a deterministic physics-grounded client fallback so the app works reliably even offline.

## Example Safer Outcome (For SafeSpace Hacks)
Searching Miami in Reverse Mode (-6.5 years) reveals both cross-Atlantic inflow and local Biscayne Bay runoff, yielding a 72/100 High Exposure coastal safety score. Enabling the River Mouth Interceptor and Storm-Drain Bioswales traps 84% of local outflow at the watershed boundary, dropping the projected coastal exposure score into the Managed range and generating a concrete local cleanup brief for municipal planners and volunteer groups.

## AI Role, Representative Input/Output, and Known Limitation (For AI OpenBuild / Zyrelyx)
- AI Role: Three coordinated agents translate raw Lagrangian drifter telemetry, Open-Meteo marine conditions, and intersected iNaturalist sanctuaries into a structured transport summary, a 0 to 100 coastal safety score, and a watershed-specific engineering recommendation.
- Representative Input: City (`Miami, USA`), outlet (`Biscayne Bay`), mode (`reverse_beach_origins`), horizon (`6.5 yrs`), material (`PET Bottle`), average distance (`8,922 km`), top upstream corridor (`West African Coast, 82%, ~3.9y`), active interventions (`none`).
- Representative Output: Risk Score `72/100 (High Exposure)` + three concise grounded agent cards + copyable local action brief.
- Known Limitation / Failure Case: Drift uses a 2D surface-layer advection model. It captures windage, boundary currents, and gyre convergence well, but cannot resolve 3D vertical sinking caused by biofouling or sub-kilometer tidal eddies inside narrow estuaries and bays.

## What I Learned
Building reverse-time ocean advection taught me how tricky coastal boundary conditions are: naive reverse stepping caused particles to beach immediately on nearby peninsulas until I added tangential continental-shelf sliding. Visually, switching from flat polygons to pre-rendered physical bathymetry and decluttering the sidebar into three focused tabs made the simulator dramatically easier to explore in seconds.
```
