// Serverless proxy that keeps GEMINI_API_KEY off the client bundle on Vercel
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!key) {
    return res.status(503).json({ error: 'MISSING_KEY' });
  }

  try {
    const { imageBase64, mimeType = 'image/jpeg', lang = 'en' } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: 'Missing image data' });
    }

    const prompt =
      lang === 'ur'
        ? `آپ کراچی کے گھریلو صارفین کے لیے بجلی کے بل کی وضاحت کرنے والے مددگار ہیں۔ اس بل کی تصویر پڑھیں اور صرف آسان اور واضح اردو میں JSON جواب دیں (کوئی markdown fencing نہیں):
{
  "month_label": "مہینہ اور سال جیسے December 2026",
  "units": نمبر صرف (اگر نظر نہ آئے تو 0),
  "total_amount": کل رقم صرف نمبر PKR میں (اگر نظر نہ آئے تو 0),
  "summary": "2-3 سادہ جملوں میں بتائیں کہ بل اتنا کیوں آیا",
  "charges_breakdown": ["اہم چارج 1", "اہم چارج 2", "اہم چارج 3"],
  "saving_tips": ["عملی بچت کا طریقہ 1", "عملی بچت کا طریقہ 2", "عملی بچت کا طریقہ 3"]
}`
        : `You are Bijli Buddy, a helpful home energy assistant for Karachi families. Read this electricity bill photo and explain it simply in plain English. Return ONLY valid JSON (no markdown code fences):
{
  "month_label": "Billing month e.g. December 2026",
  "units": number only (0 if unreadable),
  "total_amount": total payable PKR number only (0 if unreadable),
  "summary": "2-3 simple sentences explaining why the bill is this amount",
  "charges_breakdown": ["Key charge 1 explained simply", "Key charge 2", "Key charge 3"],
  "saving_tips": ["Practical tip 1", "Practical tip 2", "Practical tip 3"]
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: imageBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return res.status(upstream.status).json({
        error: `Gemini API Error (${upstream.status}): ${errText.slice(0, 180)}`,
      });
    }

    const json = await upstream.json();
    const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json|```/g, '').trim();

    try {
      return res.status(200).json(JSON.parse(cleaned));
    } catch {
      return res.status(200).json({
        month_label: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        units: 0,
        total_amount: 0,
        summary: rawText || 'Could not parse structured bill details.',
        charges_breakdown: [],
        saving_tips: [],
      });
    }
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Server error analyzing bill' });
  }
}
