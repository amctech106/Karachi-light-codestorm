export async function analyzeBillImage({ file, apiKey, lang = 'en' }) {
  const base64Data = await fileToBase64(file);
  const mimeType = file.type || 'image/jpeg';
  const key = (apiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();

  // Call the server-side proxy when no client key is supplied (keeps key hidden on Vercel)
  if (!key) {
    const proxyRes = await fetch('/api/analyze-bill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: base64Data, mimeType, lang }),
    });

    if (proxyRes.ok) {
      return proxyRes.json();
    }

    const proxyErr = await proxyRes.json().catch(() => ({}));
    if (proxyRes.status === 404 || proxyRes.status === 503 || proxyErr?.error === 'MISSING_KEY') {
      throw new Error('MISSING_KEY');
    }
    throw new Error(proxyErr?.error || `Gemini Proxy Error (${proxyRes.status})`);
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

  const response = await fetch(endpoint, {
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
                data: base64Data,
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

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API Error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const json = await response.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = rawText.replace(/```json|```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      month_label: new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      units: 0,
      total_amount: 0,
      summary: rawText || 'Could not parse structured bill details.',
      charges_breakdown: [],
      saving_tips: [],
    };
  }
}

export function getSampleBillAnalysis(lang = 'en') {
  if (lang === 'ur') {
    return {
      isSample: true,
      month_label: 'دسمبر 2026 (نمونہ)',
      units: 342,
      total_amount: 16840,
      summary:
        'آپ کا بل 342 یونٹس کی وجہ سے درمیانے مہنگے سلیب (301–500 یونٹس) میں داخل ہو گیا ہے۔ پچھلے مہینے کے مقابلے میں صرف 43 یونٹس زیادہ استعمال ہوئے جس کی وجہ سے فی یونٹ ریٹ اور ٹیکسز دونوں بڑھ گئے۔',
      charges_breakdown: [
        'انرجی چارجز: تقریباً 11,550 روپے (بنیادی یونٹس کی قیمت)',
        'فیول پرائس ایڈجسٹمنٹ (FPA): تقریباً 740 روپے',
        'GST، الیکٹرسٹی ڈیوٹی اور دیگر سرچارجز: تقریباً 4,150 روپے',
        'فکسڈ / میٹر چارجز: 400 روپے',
      ],
      saving_tips: [
        'اگر آپ صرف 43 یونٹس کم کر کے 299 پر آ جائیں تو اگلے ماہ تقریباً 2,800 سے 3,400 روپے بچ سکتے ہیں۔',
        'انورٹر AC کو 26°C پر چلائیں اور دن کے گرم وقت میں پردے بند رکھیں۔',
        'پانی کی موٹر اور استری شام 6 سے 10 بجے کے پیک اوقات میں استعمال نہ کریں۔',
      ],
    };
  }

  return {
    isSample: true,
    month_label: 'December 2026 (Sample)',
    units: 342,
    total_amount: 16840,
    summary:
      'Your household used 342 units, which pushed your bill into the higher 301–500 unit slab tier. Dropping just 43 units back below 300 would significantly lower both your per-unit cost and taxes.',
    charges_breakdown: [
      'Energy Charges (Slabs): ~Rs. 11,550 for 342 kWh consumed',
      'Fuel Price Adjustment (FPA): ~Rs. 740 variable fuel surcharge',
      'GST, Electricity Duty & Taxes: ~Rs. 4,150 (~19–24% combined)',
      'Fixed / Meter Charges: Rs. 400 monthly base fee',
    ],
    saving_tips: [
      'Trim 43 kWh next month to stay under 300 units and save roughly Rs. 2,800–3,400.',
      'Keep Inverter AC at 26°C paired with a ceiling fan for ~20% lower cooling load.',
      'Shift water motor pumping and weekly ironing outside 6 PM – 10 PM peak hours.',
    ],
  };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
