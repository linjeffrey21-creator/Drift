// Drift — Natural Earth 50m Coastlines, Major World Rivers, Named Ocean Currents,
// 40+ Global Cities & 15 Multi-Species iNaturalist Marine Sanctuaries

export const PRESET_CITIES = [
  { id: 'nyc',    name: 'New York, USA',       lon: -74.0,  lat: 40.7,  river: 'Hudson River',      outlet: [-73.5, 40.2] },
  { id: 'tokyo',  name: 'Tokyo, Japan',        lon: 139.7,  lat: 35.7,  river: 'Tokyo Bay',         outlet: [140.8, 34.8] },
  { id: 'manila', name: 'Manila, Philippines', lon: 121.0,  lat: 14.6,  river: 'Pasig River',       outlet: [123.2, 14.4] },
  { id: 'la',     name: 'Los Angeles, USA',    lon: -118.2, lat: 34.0,  river: 'LA River',          outlet: [-119.3, 33.4] },
  { id: 'lagos',  name: 'Lagos, Nigeria',      lon: 3.4,    lat: 6.5,   river: 'Lagos Lagoon',      outlet: [3.2, 5.2] },
  { id: 'mumbai', name: 'Mumbai, India',       lon: 72.8,   lat: 19.1,  river: 'Mithi River',       outlet: [71.6, 18.7] },
];

// Fast local autocomplete / offline fallback catalog (40+ coastal & major watershed cities)
export const CITY_CATALOG = [
  ...PRESET_CITIES,
  { id: 'miami',      name: 'Miami, USA',             lon: -80.19, lat: 25.76, river: 'Biscayne Bay',       outlet: [-79.7, 25.7] },
  { id: 'sf',         name: 'San Francisco, USA',     lon: -122.42,lat: 37.77, river: 'Sacramento Delta',   outlet: [-123.3, 37.6] },
  { id: 'honolulu',   name: 'Honolulu, USA',          lon: -157.86,lat: 21.31, river: 'Ala Wai Canal',      outlet: [-158.0, 20.8] },
  { id: 'boston',     name: 'Boston, USA',            lon: -71.06, lat: 42.36, river: 'Charles River',      outlet: [-70.2, 42.3] },
  { id: 'nola',       name: 'New Orleans, USA',       lon: -90.07, lat: 29.95, river: 'Mississippi River',  outlet: [-89.2, 28.8] },
  { id: 'seattle',    name: 'Seattle, USA',           lon: -122.33,lat: 47.61, river: 'Puget Sound',        outlet: [-125.1, 48.3] },
  { id: 'vancouver',  name: 'Vancouver, Canada',      lon: -123.12,lat: 49.28, river: 'Fraser River',       outlet: [-125.6, 48.6] },
  { id: 'london',     name: 'London, UK',             lon: -0.12,  lat: 51.51, river: 'River Thames',       outlet: [1.8, 51.6] },
  { id: 'lisbon',     name: 'Lisbon, Portugal',       lon: -9.14,  lat: 38.72, river: 'Tagus River',        outlet: [-9.8, 38.6] },
  { id: 'barcelona',  name: 'Barcelona, Spain',       lon: 2.17,   lat: 41.39, river: 'Besòs & Llobregat',  outlet: [2.6, 41.1] },
  { id: 'marseille',  name: 'Marseille, France',      lon: 5.37,   lat: 43.30, river: 'Rhône Delta',        outlet: [5.1, 42.9] },
  { id: 'athens',     name: 'Athens, Greece',         lon: 23.73,  lat: 37.98, river: 'Saronic Gulf',       outlet: [23.6, 37.4] },
  { id: 'rotterdam',  name: 'Rotterdam, Netherlands', lon: 4.48,   lat: 51.92, river: 'Rhine–Meuse Delta',  outlet: [3.6, 52.1] },
  { id: 'shanghai',   name: 'Shanghai, China',        lon: 121.47, lat: 31.23, river: 'Yangtze River',      outlet: [122.6, 31.1] },
  { id: 'hongkong',   name: 'Hong Kong, China',       lon: 114.17, lat: 22.32, river: 'Pearl River',        outlet: [114.5, 21.8] },
  { id: 'seoul',      name: 'Seoul, South Korea',     lon: 126.98, lat: 37.57, river: 'Han River',          outlet: [125.7, 37.2] },
  { id: 'taipei',     name: 'Taipei, Taiwan',         lon: 121.56, lat: 25.03, river: 'Tamsui River',       outlet: [121.2, 25.4] },
  { id: 'jakarta',    name: 'Jakarta, Indonesia',     lon: 106.85, lat: -6.21, river: 'Ciliwung River',     outlet: [106.8, -5.6] },
  { id: 'bali',       name: 'Denpasar, Bali',         lon: 115.22, lat: -8.65, river: 'Badung Strait',      outlet: [115.4, -9.2] },
  { id: 'bangkok',    name: 'Bangkok, Thailand',      lon: 100.50, lat: 13.76, river: 'Chao Phraya River',  outlet: [100.6, 12.9] },
  { id: 'hcmc',       name: 'Ho Chi Minh City, Vietnam', lon: 106.70, lat: 10.78, river: 'Mekong & Saigon', outlet: [107.4, 10.0] },
  { id: 'singapore',  name: 'Singapore',              lon: 103.82, lat: 1.35,  river: 'Singapore Strait',   outlet: [104.2, 1.1] },
  { id: 'kolkata',    name: 'Kolkata, India',         lon: 88.36,  lat: 22.57, river: 'Ganges–Hooghly',     outlet: [88.4, 21.1] },
  { id: 'dhaka',      name: 'Dhaka, Bangladesh',      lon: 90.41,  lat: 23.81, river: 'Brahmaputra Delta',  outlet: [90.6, 21.3] },
  { id: 'karachi',    name: 'Karachi, Pakistan',      lon: 67.01,  lat: 24.86, river: 'Indus Delta',        outlet: [66.6, 24.3] },
  { id: 'sydney',     name: 'Sydney, Australia',      lon: 151.21, lat: -33.87,river: 'Parramatta River',   outlet: [151.8, -33.9] },
  { id: 'auckland',   name: 'Auckland, New Zealand',  lon: 174.76, lat: -36.85,river: 'Hauraki Gulf',       outlet: [175.6, -36.4] },
  { id: 'capetown',   name: 'Cape Town, South Africa',lon: 18.42,  lat: -33.92,river: 'Table Bay',          outlet: [17.8, -34.1] },
  { id: 'cairo',      name: 'Cairo, Egypt',           lon: 31.24,  lat: 30.04, river: 'Nile River',         outlet: [31.2, 31.8] },
  { id: 'accra',      name: 'Accra, Ghana',           lon: -0.19,  lat: 5.60,  river: 'Odaw River',         outlet: [-0.2, 4.9] },
  { id: 'rio',        name: 'Rio de Janeiro, Brazil', lon: -43.17, lat: -22.91,river: 'Guanabara Bay',      outlet: [-42.8, -23.4] },
  { id: 'buenosaires',name: 'Buenos Aires, Argentina',lon: -58.38, lat: -34.60,river: 'Río de la Plata',    outlet: [-55.4, -35.6] },
  { id: 'lima',       name: 'Lima, Peru',             lon: -77.04, lat: -12.05,river: 'Rímac River',        outlet: [-77.7, -12.2] },
  { id: 'cancun',     name: 'Cancún, Mexico',         lon: -86.85, lat: 21.16, river: 'Yucatán Channel',    outlet: [-86.2, 21.2] },
  { id: 'chicago',    name: 'Chicago, USA',           lon: -87.63, lat: 41.88, river: 'Illinois → Mississippi', outlet: [-89.2, 28.8] },
  { id: 'paris',      name: 'Paris, France',          lon: 2.35,   lat: 48.86, river: 'Seine River',        outlet: [-0.4, 49.6] },
];

// Major Plastic-Carrying World Rivers drawn on the daylight atlas
export const MAJOR_RIVERS = [
  { name: 'Mississippi', pts: [[-93.2, 44.9], [-90.2, 38.6], [-90.1, 35.1], [-91.2, 30.5], [-89.2, 29.1]] },
  { name: 'Hudson',      pts: [[-74.0, 44.1], [-73.7, 42.6], [-73.9, 41.5], [-74.0, 40.6]] },
  { name: 'St. Lawrence',pts: [[-76.5, 44.2], [-73.6, 45.5], [-71.2, 46.8], [-66.5, 49.3]] },
  { name: 'Amazon',      pts: [[-73.2, -3.7], [-67.0, -3.1], [-60.0, -3.1], [-54.7, -2.4], [-49.5, -0.3]] },
  { name: 'Paraná',      pts: [[-51.0, -20.1], [-54.6, -25.5], [-58.8, -27.5], [-60.6, -32.9], [-58.4, -34.6]] },
  { name: 'Nile',        pts: [[32.5, 1.0],   [32.5, 15.6],  [32.9, 24.1],  [31.2, 30.0],  [31.1, 31.5]] },
  { name: 'Niger',       pts: [[-8.0, 12.6],  [-3.0, 16.7],  [2.1, 13.5],   [6.8, 7.8],    [6.1, 4.4]] },
  { name: 'Congo',       pts: [[25.2, 0.5],   [18.2, 0.1],   [15.3, -4.3],  [12.4, -6.0]] },
  { name: 'Danube',      pts: [[10.0, 48.4],  [16.4, 48.2],  [19.0, 47.5],  [20.5, 44.8],  [29.6, 45.2]] },
  { name: 'Rhine',       pts: [[8.5, 47.5],   [8.4, 49.5],   [7.0, 50.9],   [4.2, 52.0]] },
  { name: 'Ganges',      pts: [[78.0, 30.0],  [82.9, 25.3],  [87.9, 24.8],  [89.8, 22.0]] },
  { name: 'Indus',       pts: [[75.5, 35.4],  [71.6, 32.6],  [68.9, 27.7],  [67.4, 24.1]] },
  { name: 'Yangtze',     pts: [[99.5, 27.5],  [106.5, 29.6], [114.3, 30.6], [118.8, 32.1], [121.9, 31.3]] },
  { name: 'Pearl',       pts: [[106.2, 24.5], [109.5, 23.4], [112.4, 23.1], [113.7, 22.6]] },
  { name: 'Mekong',      pts: [[100.1, 21.5], [102.6, 17.9], [105.8, 15.1], [104.9, 11.6], [106.7, 9.7]] },
];

// Mid-ocean ridges & deep ocean trenches for physical bathymetric relief rendering
export const BATHYMETRY_RIDGES = [
  // Mid-Atlantic Ridge
  [[-28, 62], [-31, 48], [-39, 34], [-44, 18], [-30, 2], [-14, -14], [-13, -34], [-8, -52]],
  // East Pacific Rise
  [[-108, 18], [-104, 2], [-113, -18], [-115, -36], [-134, -54]],
  // Southwest & Central Indian Ridge
  [[65, 8], [67, -12], [70, -25], [56, -38], [32, -46]],
];

export const BATHYMETRY_TRENCHES = [
  // Mariana & Japan Trench
  [[144, 38], [143, 27], [146, 18], [142, 11]],
  // Peru-Chile Trench
  [[-81, -6], [-76, -16], [-72, -26], [-73, -38]],
  // Java Trench
  [[96, 2], [104, -7], [115, -11], [124, -10]],
  // Puerto Rico Trench
  [[-70, 20], [-65, 19.8], [-60, 18.2]],
];

export const OCEAN_BASIN_LABELS = [
  { name: 'NORTH PACIFIC OCEAN',  lon: -158, lat: 14 },
  { name: 'SOUTH PACIFIC OCEAN',  lon: -136, lat: -38 },
  { name: 'NORTH ATLANTIC OCEAN', lon: -42,  lat: 16 },
  { name: 'SOUTH ATLANTIC OCEAN', lon: -20,  lat: -14 },
  { name: 'INDIAN OCEAN',         lon: 74,   lat: -10 },
  { name: 'SOUTHERN OCEAN',       lon: 20,   lat: -62 },
];

// Classic National-Geographic Italic Ocean Current Labels
export const CURRENT_LABELS = [
  { name: 'Gulf Stream',         lon: -66,  lat: 38,  angle: -24 },
  { name: 'North Atlantic Drift',lon: -28,  lat: 48,  angle: -14 },
  { name: 'Canary Current',      lon: -20,  lat: 26,  angle: -66 },
  { name: 'Kuroshio Current',    lon: 144,  lat: 34,  angle: -22 },
  { name: 'California Current',  lon: -127, lat: 31,  angle: 62 },
  { name: 'Humboldt Current',    lon: -83,  lat: -20, angle: -72 },
  { name: 'Benguela Current',    lon: 8,    lat: -22, angle: -68 },
  { name: 'Agulhas Current',     lon: 32,   lat: -32, angle: -42 },
  { name: 'Antarctic Circumpolar Current', lon: 22, lat: -55, angle: 0 },
];

export const GYRE_CENTERS = [
  { id: 'npac', name: 'Great Pacific Garbage Patch', lon: -145, lat: 33,  radiusLon: 24, radiusLat: 11, spin: -1 },
  { id: 'natl', name: 'North Atlantic Patch',        lon: -42,  lat: 30,  radiusLon: 18, radiusLat: 10, spin: -1 },
  { id: 'spac', name: 'South Pacific Patch',         lon: -108, lat: -28, radiusLon: 22, radiusLat: 10, spin:  1 },
  { id: 'satl', name: 'South Atlantic Patch',        lon: -16,  lat: -28, radiusLon: 16, radiusLat: 9,  spin:  1 },
  { id: 'ind',  name: 'Indian Ocean Patch',          lon: 78,   lat: -27, radiusLon: 18, radiusLat: 9,  spin:  1 },
];

// Verified iNaturalist marine species catalog
export const SPECIES_DB = {
  green_turtle:    { name: 'Green Sea Turtle',       status: 'Endangered',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/197457958/medium.jpg', url: 'https://www.inaturalist.org/taxa/39659',  threat: 'Mistakes clear plastic film and fragments for jellyfish and seagrass.' },
  leatherback:     { name: 'Leatherback Sea Turtle', status: 'Vulnerable',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/244918310/medium.jpg', url: 'https://www.inaturalist.org/taxa/39677',  threat: 'Up to 1 in 3 leatherbacks have ingested drifting plastic bags mistaken for jellyfish.' },
  hawksbill:       { name: 'Hawksbill Sea Turtle',   status: 'Critically Endangered', photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/308087101/medium.jpeg',url: 'https://www.inaturalist.org/taxa/39672',  threat: 'Entangles in reef-snagged ghost nets and ingests microplastics while foraging on sponges.' },
  albatross:       { name: 'Laysan Albatross',       status: 'Near Threatened',       photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/23832693/medium.jpg',  url: 'https://www.inaturalist.org/taxa/4144',   threat: '97% of Midway chicks contain plastic caps and shards skimmed from the surface by parents.' },
  blue_whale:      { name: 'Blue Whale',             status: 'Endangered',            photo: 'https://static.inaturalist.org/photos/194385336/medium.jpg',                 url: 'https://www.inaturalist.org/taxa/41553',  threat: 'Engulfs up to 10 million microplastic fragments per day while lunge-feeding on krill.' },
  humpback:        { name: 'Humpback Whale',         status: 'Least Concern',         photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/255461843/medium.jpg', url: 'https://www.inaturalist.org/taxa/41566',  threat: 'Faces severe entanglement from drifting nylon ghost nets along migration corridors.' },
  sperm_whale:     { name: 'Sperm Whale',            status: 'Vulnerable',            photo: 'https://static.inaturalist.org/photos/333015482/medium.jpeg',                url: 'https://www.inaturalist.org/taxa/74890',  threat: 'Deep-diving squid hunters frequently swallow sinking plastic sheets and netting.' },
  dolphin:         { name: 'Bottlenose Dolphin',     status: 'Least Concern',         photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/611231392/medium.jpg', url: 'https://www.inaturalist.org/taxa/41482',  threat: 'Bioaccumulates microfibers and tire-wear additives from coastal prey fish.' },
  puffin:          { name: 'Atlantic Puffin',        status: 'Vulnerable',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/63139388/medium.jpg',  url: 'https://www.inaturalist.org/taxa/4504',   threat: 'Ingests floating microplastic pellets mistaken for small schooling fish eggs.' },
  monk_seal:       { name: 'Hawaiian Monk Seal',     status: 'Endangered',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/71303285/medium.jpg',  url: 'https://www.inaturalist.org/taxa/446640', threat: 'One of the highest entanglement rates of any pinniped from Pacific ghost nets.' },
  manta:           { name: 'Oceanic Manta Ray',      status: 'Endangered',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/33852153/medium.jpg',  url: 'https://www.inaturalist.org/taxa/623966', threat: 'Filters hundreds of cubic meters of plankton-rich water hourly, swallowing microfibers.' },
  whale_shark:     { name: 'Whale Shark',            status: 'Endangered',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/519729370/medium.jpg', url: 'https://www.inaturalist.org/taxa/52188',  threat: 'Surface filter-feeder ingesting hundreds of floating microplastics per hour in coastal fronts.' },
  sea_lion:        { name: 'California Sea Lion',    status: 'Least Concern',         photo: 'https://static.inaturalist.org/photos/11888923/medium.png',                  url: 'https://www.inaturalist.org/taxa/41740',  threat: 'Frequently entangled by packing straps, plastic rings, and derelict fishing gear.' },
  iguana:          { name: 'Marine Iguana',          status: 'Vulnerable',            photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/223675967/medium.jpg', url: 'https://www.inaturalist.org/taxa/35347',  threat: 'Microplastics coat intertidal algae beds where Galapagos marine iguanas graze.' },
  african_penguin: { name: 'African Penguin',        status: 'Critically Endangered', photo: 'https://static.inaturalist.org/photos/79056615/medium.jpg',                  url: 'https://www.inaturalist.org/taxa/3813',   threat: 'Ingests microplastics via anchovy prey and tangles in coastal fishing line.' },
  little_penguin:  { name: 'Little Penguin',         status: 'Least Concern',         photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/85115528/medium.jpg',  url: 'https://www.inaturalist.org/taxa/3817',   threat: 'Surface-foraging seabird affected by urban stormwater microfibers near southern coasts.' },
  hammerhead:      { name: 'Scalloped Hammerhead',   status: 'Critically Endangered', photo: 'https://inaturalist-open-data.s3.amazonaws.com/photos/86555463/medium.jpeg', url: 'https://www.inaturalist.org/taxa/56764',  threat: 'Aggregates along current convergence fronts where drifting ghost nets concentrate.' },
  dugong:          { name: 'Dugong',                 status: 'Vulnerable',            photo: 'https://static.inaturalist.org/photos/32274342/medium.jpg',                  url: 'https://www.inaturalist.org/taxa/46306',  threat: 'Grazes coastal seagrass meadows heavily impacted by sinking plastic bags and runoff.' },
};

// 15 Global Marine Biodiversity Hotspots & Sanctuaries (each with 3 real affected species)
export const WILDLIFE_ZONES = [
  { id: 'sargasso',     name: 'Sargasso Sea Nursery',         region: 'North Atlantic',    lon: -56,  lat: 28,  r: 13, species: ['green_turtle', 'leatherback', 'sperm_whale'] },
  { id: 'stellwagen',   name: 'Gulf Stream & Shelf Break',    region: 'NW Atlantic',       lon: -68,  lat: 40,  r: 10, species: ['humpback', 'leatherback', 'puffin'] },
  { id: 'celtic',       name: 'North Atlantic Seabird Shelf', region: 'NE Atlantic',       lon: -14,  lat: 51,  r: 10, species: ['puffin', 'dolphin', 'humpback'] },
  { id: 'pelagos',      name: 'Mediterranean Pelagos',        region: 'Mediterranean Sea', lon: 9,    lat: 41,  r: 8,  species: ['sperm_whale', 'dolphin', 'green_turtle'] },
  { id: 'canary',       name: 'Canary Current Upwelling',     region: 'East Atlantic',     lon: -20,  lat: 23,  r: 10, species: ['green_turtle', 'sperm_whale', 'dolphin'] },
  { id: 'benguela',     name: 'Benguela Upwelling',           region: 'South Atlantic',    lon: 8,    lat: -24, r: 11, species: ['african_penguin', 'humpback', 'leatherback'] },
  { id: 'brazil',       name: 'Abrolhos Coral Bank',          region: 'SW Atlantic',       lon: -34,  lat: -18, r: 10, species: ['humpback', 'hawksbill', 'dolphin'] },
  { id: 'maldives',     name: 'Maldives & Chagos Atolls',     region: 'Indian Ocean',      lon: 73,   lat: 2,   r: 11, species: ['whale_shark', 'manta', 'hawksbill'] },
  { id: 'madagascar',   name: 'Mozambique Channel Reefs',     region: 'SW Indian Ocean',   lon: 41,   lat: -20, r: 10, species: ['dugong', 'whale_shark', 'green_turtle'] },
  { id: 'coraltriangle',name: 'Coral Triangle Sanctuary',     region: 'Indo-Pacific',      lon: 127,  lat: 2,   r: 13, species: ['manta', 'hawksbill', 'dugong'] },
  { id: 'kuroshio',     name: 'Kuroshio & Okinawa Reefs',     region: 'NW Pacific',        lon: 136,  lat: 28,  r: 11, species: ['green_turtle', 'humpback', 'whale_shark'] },
  { id: 'gbr',          name: 'Great Barrier Reef',           region: 'Coral Sea',         lon: 151,  lat: -19, r: 11, species: ['dugong', 'hawksbill', 'little_penguin'] },
  { id: 'midway',       name: 'Midway Atoll & N. Pacific',    region: 'Central Pacific',   lon: -168, lat: 29,  r: 13, species: ['albatross', 'monk_seal', 'green_turtle'] },
  { id: 'california',   name: 'California Current Upwelling', region: 'NE Pacific',        lon: -125, lat: 35,  r: 11, species: ['blue_whale', 'sea_lion', 'leatherback'] },
  { id: 'galapagos',    name: 'Galapagos Marine Reserve',     region: 'Eastern Pacific',   lon: -91,  lat: -1,  r: 10, species: ['hammerhead', 'iguana', 'manta'] },
];

export const PLASTIC_TYPES = {
  bottle:     { name: 'PET Bottle',    windage: 1.18, fragRate: 1.0, color: '#d94826', note: 'High windage & buoyancy — rides surface currents quickly into subtropical gyres while shedding UV micro-shards.' },
  microfiber: { name: 'Microfibers',   windage: 0.92, fragRate: 2.4, color: '#0284c7', note: 'Tiny synthetic laundry threads that disperse widely through upper waters and enter plankton food webs.' },
  ghostnet:   { name: 'Ghost Net',     windage: 0.85, fragRate: 0.45,color: '#b45309', note: 'Heavy nylon gear (~46% of Great Pacific Garbage Patch mass) that entangles turtles, seals, and whales for decades.' },
  tire:       { name: 'Tire Dust',     windage: 0.80, fragRate: 1.8, color: '#7c3aed', note: 'Washed off city roads during rainstorms — one of the largest sources of coastal microplastics worldwide.' },
};

// High-Resolution Natural Earth 50m GeoJSON + O(1) Land Mask Bitmap (720 x 360)
export let WORLD_GEOJSON = null;
const MASK_W = 720;
const MASK_H = 360;
let landMask = null;

export async function loadWorldGeo() {
  try {
    const resp = await fetch('assets/ne_50m_land.geojson');
    if (!resp.ok) throw new Error('50m failed');
    WORLD_GEOJSON = await resp.json();
  } catch {
    const resp = await fetch('assets/ne_110m_land.geojson');
    WORLD_GEOJSON = await resp.json();
  }

  const c = document.createElement('canvas');
  c.width = MASK_W;
  c.height = MASK_H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, MASK_W, MASK_H);
  ctx.fillStyle = '#fff';

  for (const feat of WORLD_GEOJSON.features) {
    const geom = feat.geometry;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    for (const poly of polys) {
      ctx.beginPath();
      for (const ring of poly) {
        ring.forEach(([lon, lat], idx) => {
          const x = ((lon + 180) / 360) * MASK_W;
          const y = ((90 - lat) / 180) * MASK_H;
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
      }
      ctx.fill();
    }
  }
  const data = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  landMask = new Uint8Array(MASK_W * MASK_H);
  for (let i = 0; i < MASK_W * MASK_H; i++) landMask[i] = data[i * 4] > 128 ? 1 : 0;
  return WORLD_GEOJSON;
}

export function isLand(lon, lat) {
  if (lat < -74 || lat > 84) return true;
  if (!landMask) return false;
  const x = Math.min(MASK_W - 1, Math.max(0, Math.floor(((lon + 180) / 360) * MASK_W)));
  const y = Math.min(MASK_H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * MASK_H)));
  return landMask[y * MASK_W + x] === 1;
}

export function findNearestOceanPoint(lon, lat) {
  if (!isLand(lon, lat)) return [lon, lat];
  for (let rad = 0.8; rad <= 28; rad += 0.8) {
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      const tLon = Math.max(-179, Math.min(179, lon + Math.cos(ang) * rad * 1.2));
      const tLat = Math.max(-68, Math.min(76, lat + Math.sin(ang) * rad));
      if (!isLand(tLon, tLat)) return [tLon, tLat];
    }
  }
  return [lon, lat];
}

export function matchLocalCity(query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    CITY_CATALOG.find(c => c.name.toLowerCase() === q) ||
    CITY_CATALOG.find(c => c.name.toLowerCase().startsWith(q)) ||
    CITY_CATALOG.find(c => c.name.toLowerCase().includes(q) || c.river.toLowerCase().includes(q)) ||
    null
  );
}
