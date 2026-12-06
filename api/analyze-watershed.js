// Vercel Serverless Endpoint: /api/analyze-watershed
// Runs a structured 3-Agent Gemini 2.5 Flash watershed analysis grounded strictly in
// live Lagrangian drift telemetry, Open-Meteo marine conditions, and iNaturalist sanctuary data.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured; client fallback active.' });
  }

  const payload = req.body || {};
  const prompt = [
    'You are a 3-agent oceanographic & coastal safety intelligence system for the Drift Ocean Plastic Atlas.',
    'Given ONLY the verified simulation telemetry JSON below, return strict JSON with keys:',
    '{ "engine": "Gemini 2.5 Flash Multi-Agent Pipeline", "riskScore": <int 0-100>, "riskBand": "Managed"|"Elevated"|"High Exposure", "agents": [ { "id": "transport", "name": "Oceanographic Transport Agent", "role": "Advection & Gyre Telemetry", "summary": "<2 concise sentences>" }, { "id": "safety", "name": "Marine & Coastal Safety Agent", "role": "Ecosystem & Shoreline Hazard", "summary": "<2 concise sentences>" }, { "id": "policy", "name": "Watershed Policy Planner Agent", "role": "Upstream Capture ROI", "summary": "<2 concise sentences>" } ], "limitation": "<1 honest sentence on 2D surface-advection model limits>" }',
    'Never invent numbers not present in the telemetry JSON.',
    `TELEMETRY: ${JSON.stringify(payload)}`,
  ].join('\n');

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.25,
          },
        }),
      }
    );
    if (!resp.ok) {
      return res.status(502).json({ error: `Gemini API HTTP ${resp.status}` });
    }
    const json = await resp.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(text);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: String(err?.message || err) });
  }
}
