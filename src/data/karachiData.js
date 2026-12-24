export const DEFAULT_KARACHI_AREAS = [
  {
    id: 'area-clifton-5',
    name: 'Clifton Block 5',
    name_ur: 'کلفٹن بلاک 5',
    zone: 'South',
    zone_ur: 'جنوبی کراچی',
    feeder_code: 'KE-CLF-05',
    category: 'exempt',
    schedule: [],
  },
  {
    id: 'area-dha-6',
    name: 'DHA Phase 6',
    name_ur: 'ڈی ایچ اے فیز 6',
    zone: 'South',
    zone_ur: 'جنوبی کراچی',
    feeder_code: 'KE-DHA-06',
    category: 'exempt',
    schedule: [],
  },
  {
    id: 'area-gulshan-13d',
    name: 'Gulshan-e-Iqbal Block 13D',
    name_ur: 'گلشنِ اقبال بلاک 13D',
    zone: 'East',
    zone_ur: 'مشرقی کراچی',
    feeder_code: 'KE-GLI-13D',
    category: 'low',
    schedule: [
      { start: '08:00', end: '09:30', label: 'Morning' },
      { start: '17:00', end: '18:30', label: 'Evening' },
    ],
  },
  {
    id: 'area-pechs-2',
    name: 'PECHS Block 2',
    name_ur: 'پی ای سی ایچ ایس بلاک 2',
    zone: 'East',
    zone_ur: 'مشرقی کراچی',
    feeder_code: 'KE-PEC-02',
    category: 'low',
    schedule: [
      { start: '10:00', end: '11:30', label: 'Midday' },
      { start: '20:00', end: '21:30', label: 'Night' },
    ],
  },
  {
    id: 'area-nnazimabad-h',
    name: 'North Nazimabad Block H',
    name_ur: 'نارتھ ناظم آباد بلاک H',
    zone: 'Central',
    zone_ur: 'وسطی کراچی',
    feeder_code: 'KE-NNZ-H1',
    category: 'medium',
    schedule: [
      { start: '07:00', end: '09:00', label: 'Morning' },
      { start: '14:00', end: '16:00', label: 'Afternoon' },
      { start: '22:00', end: '23:30', label: 'Night' },
    ],
  },
  {
    id: 'area-johar-15',
    name: 'Gulistan-e-Johar Block 15',
    name_ur: 'گلستانِ جوہر بلاک 15',
    zone: 'East',
    zone_ur: 'مشرقی کراچی',
    feeder_code: 'KE-GEJ-15',
    category: 'medium',
    schedule: [
      { start: '06:00', end: '08:00', label: 'Morning' },
      { start: '13:00', end: '15:00', label: 'Afternoon' },
      { start: '19:30', end: '21:30', label: 'Evening' },
    ],
  },
  {
    id: 'area-bahadurabad',
    name: 'Bahadurabad',
    name_ur: 'بہادرآباد',
    zone: 'East',
    zone_ur: 'مشرقی کراچی',
    feeder_code: 'KE-BHD-04',
    category: 'low',
    schedule: [
      { start: '09:00', end: '10:30', label: 'Morning' },
      { start: '18:00', end: '19:30', label: 'Evening' },
    ],
  },
  {
    id: 'area-korangi-4',
    name: 'Korangi No. 4',
    name_ur: 'کورنگی نمبر 4',
    zone: 'Korangi',
    zone_ur: 'کورنگی',
    feeder_code: 'KE-KRG-04',
    category: 'high',
    schedule: [
      { start: '05:30', end: '08:00', label: 'Morning' },
      { start: '11:30', end: '14:00', label: 'Midday' },
      { start: '17:00', end: '19:30', label: 'Evening' },
      { start: '22:30', end: '00:30', label: 'Night' },
    ],
  },
  {
    id: 'area-malir-cantt',
    name: 'Malir Cantt / Model Colony',
    name_ur: 'ملیر کینٹ / ماڈل کالونی',
    zone: 'Malir',
    zone_ur: 'ملیر',
    feeder_code: 'KE-MLR-09',
    category: 'medium',
    schedule: [
      { start: '08:30', end: '10:30', label: 'Morning' },
      { start: '15:00', end: '17:00', label: 'Afternoon' },
      { start: '21:00', end: '22:30', label: 'Night' },
    ],
  },
  {
    id: 'area-saddar',
    name: 'Saddar / Empress Market',
    name_ur: 'صدر / ایمپریس مارکیٹ',
    zone: 'South',
    zone_ur: 'جنوبی کراچی',
    feeder_code: 'KE-SDR-02',
    category: 'low',
    schedule: [
      { start: '12:00', end: '13:30', label: 'Afternoon' },
      { start: '23:00', end: '00:30', label: 'Night' },
    ],
  },
];

export const APPLIANCE_PRESETS = [
  { name: 'Inverter AC 1.5 Ton', name_ur: 'انورٹر AC 1.5 ٹن', category: 'cooling', watts: 1100, defaultHours: 6 },
  { name: 'Split AC 1.5 Ton (Old)', name_ur: 'نان انورٹر AC 1.5 ٹن', category: 'cooling', watts: 1800, defaultHours: 5 },
  { name: 'Ceiling Fan', name_ur: 'چھت کا پنکھا', category: 'cooling', watts: 80, defaultHours: 14 },
  { name: 'BLDC / Inverter Fan', name_ur: 'BLDC انورٹر پنکھا', category: 'cooling', watts: 35, defaultHours: 14 },
  { name: 'Room Cooler', name_ur: 'ایئر کولر', category: 'cooling', watts: 220, defaultHours: 8 },
  { name: 'LED Bulb (12W)', name_ur: 'LED بلب (12 واٹ)', category: 'lighting', watts: 12, defaultHours: 8 },
  { name: 'Refrigerator (Inverter)', name_ur: 'فریج (انورٹر)', category: 'kitchen', watts: 150, defaultHours: 16 },
  { name: 'Microwave Oven', name_ur: 'مائیکرو ویو اوون', category: 'kitchen', watts: 1200, defaultHours: 0.5 },
  { name: 'Water Dispenser', name_ur: 'واٹر ڈسپنسر', category: 'kitchen', watts: 500, defaultHours: 6 },
  { name: 'Electric Iron', name_ur: 'بجلی کی استری', category: 'laundry', watts: 1200, defaultHours: 0.5 },
  { name: 'Washing Machine', name_ur: 'واشنگ مشین', category: 'laundry', watts: 500, defaultHours: 1 },
  { name: 'Water Motor (1 HP)', name_ur: 'پانی کی موٹر (1 HP)', category: 'other', watts: 750, defaultHours: 1 },
  { name: 'LED TV (43")', name_ur: 'LED ٹی وی (43 انچ)', category: 'electronics', watts: 75, defaultHours: 5 },
  { name: 'Desktop PC / Laptop', name_ur: 'کمپیوٹر / لیپ ٹاپ', category: 'electronics', watts: 180, defaultHours: 6 },
];

export const DEFAULT_HOME_APPLIANCES = [
  { id: 'def-1', name: 'Inverter AC 1.5 Ton', category: 'cooling', watts: 1100, quantity: 1, hours_per_day: 6 },
  { id: 'def-2', name: 'Ceiling Fan', category: 'cooling', watts: 80, quantity: 4, hours_per_day: 14 },
  { id: 'def-3', name: 'LED Bulb (12W)', category: 'lighting', watts: 12, quantity: 8, hours_per_day: 7 },
  { id: 'def-4', name: 'Refrigerator (Inverter)', category: 'kitchen', watts: 150, quantity: 1, hours_per_day: 16 },
  { id: 'def-5', name: 'Water Motor (1 HP)', category: 'other', watts: 750, quantity: 1, hours_per_day: 1 },
  { id: 'def-6', name: 'Electric Iron', category: 'laundry', watts: 1200, quantity: 1, hours_per_day: 0.5 },
];

export const CATEGORY_COLORS = {
  cooling: '#f59e0b',
  lighting: '#eab308',
  kitchen: '#10b981',
  laundry: '#3b82f6',
  electronics: '#8b5cf6',
  other: '#64748b',
};

/** Calculate monthly kWh for a single appliance */
export function getApplianceMonthlyUnits(appliance) {
  const watts = Number(appliance.watts) || 0;
  const qty = Number(appliance.quantity) || 0;
  const hrs = Number(appliance.hours_per_day) || 0;
  return (watts * qty * hrs * 30) / 1000;
}

/**
 * Estimate Pakistani residential bill using progressive tariff slabs,
 * fuel price adjustment, fixed meter fee, and combined taxes (~19%).
 */
export function calculateBill(totalUnits) {
  const units = Math.max(0, Number(totalUnits) || 0);
  if (units === 0) {
    return {
      units: 0,
      energyCost: 0,
      fpa: 0,
      taxes: 0,
      meterFee: 0,
      total: 0,
      slabKey: 'slabProtected',
      slabColor: 'emerald',
    };
  }

  let energyCost = 0;
  let slabKey = 'slabProtected';
  let slabColor = 'emerald';

  if (units <= 100) {
    energyCost = units * 16.48;
  } else if (units <= 200) {
    energyCost = 100 * 16.48 + (units - 100) * 22.95;
  } else if (units <= 300) {
    energyCost = 100 * 27.14 + 100 * 32.03 + (units - 200) * 34.26;
    slabKey = 'slabStandard';
    slabColor = 'amber';
  } else if (units <= 500) {
    energyCost = 100 * 27.14 + 100 * 32.03 + 100 * 34.26 + (units - 300) * 41.0;
    slabKey = 'slabMid';
    slabColor = 'orange';
  } else if (units <= 700) {
    energyCost =
      100 * 27.14 + 100 * 32.03 + 100 * 34.26 + 200 * 41.0 + (units - 500) * 45.2;
    slabKey = 'slabHigh';
    slabColor = 'rose';
  } else {
    energyCost =
      100 * 27.14 +
      100 * 32.03 +
      100 * 34.26 +
      200 * 41.0 +
      200 * 45.2 +
      (units - 700) * 48.84;
    slabKey = 'slabPeak';
    slabColor = 'red';
  }

  const fpa = units * 2.15;
  const meterFee = units > 300 ? 400 : 200;
  const subTotal = energyCost + fpa + meterFee;
  const taxes = subTotal * 0.19;
  const total = Math.round(subTotal + taxes);

  return {
    units: Math.round(units * 10) / 10,
    energyCost: Math.round(energyCost),
    fpa: Math.round(fpa),
    taxes: Math.round(taxes),
    meterFee,
    total,
    slabKey,
    slabColor,
  };
}

/** Generate dynamic, ranked saving recommendations based on user's actual appliances */
export function generateSavingTips(appliances, lang = 'en') {
  if (!appliances.length) return [];

  const totalUnits = appliances.reduce((sum, a) => sum + getApplianceMonthlyUnits(a), 0);
  const currentBill = calculateBill(totalUnits).total;
  const tips = [];

  appliances.forEach((app) => {
    const units = getApplianceMonthlyUnits(app);
    const lowerName = app.name.toLowerCase();

    // AC usage & temperature optimization
    if (lowerName.includes('ac') && app.hours_per_day >= 2) {
      const reducedUnits = (app.watts * app.quantity * 1 * 30) / 1000; // 1 hour less per day
      const newBill = calculateBill(Math.max(0, totalUnits - reducedUnits)).total;
      const savings = Math.max(0, currentBill - newBill);
      if (savings > 0) {
        tips.push({
          id: `ac-hour-${app.id}`,
          applianceId: app.id,
          impact: 'high',
          unitsSaved: Math.round(reducedUnits),
          pkrSaved: savings,
          title:
            lang === 'ur'
              ? `${app.name} کو روزانہ 1 گھنٹہ کم چلائیں`
              : `Run ${app.name} 1 hour less daily`,
          description:
            lang === 'ur'
              ? `26°C سیٹ پوائنٹ اور چھت کے پنکھے کے ساتھ 1 گھنٹہ کم استعمال سے تقریباً ${Math.round(reducedUnits)} یونٹس ماہانہ بچتے ہیں۔`
              : `Pair a 26°C setpoint with a ceiling fan to comfortably cut 1 hour/day and avoid steep slab rates.`,
        });
      }
    }

    // Old non-inverter AC swap hint
    if ((lowerName.includes('old') || app.watts >= 1500) && lowerName.includes('ac')) {
      const savedUnits = units * 0.35;
      const newBill = calculateBill(Math.max(0, totalUnits - savedUnits)).total;
      const savings = Math.max(0, currentBill - newBill);
      if (savings > 0) {
        tips.push({
          id: `ac-inv-${app.id}`,
          applianceId: app.id,
          impact: 'high',
          unitsSaved: Math.round(savedUnits),
          pkrSaved: savings,
          title:
            lang === 'ur'
              ? `${app.name} کی جگہ DC انورٹر استعمال کریں`
              : `Upgrade ${app.name} to DC Inverter`,
          description:
            lang === 'ur'
              ? `انورٹر AC تقریباً 35% کم بجلی لیتا ہے، خاص طور پر لمبے استعمال میں۔`
              : `DC Inverter ACs typically reduce cooling consumption by ~35% compared to fixed-speed units.`,
        });
      }
    }

    // Old ceiling fan -> BLDC swap
    if (lowerName.includes('fan') && !lowerName.includes('bldc') && app.watts >= 65) {
      const wattsSaved = Math.max(0, app.watts - 35);
      const savedUnits = (wattsSaved * app.quantity * app.hours_per_day * 30) / 1000;
      const newBill = calculateBill(Math.max(0, totalUnits - savedUnits)).total;
      const savings = Math.max(0, currentBill - newBill);
      if (savings > 0) {
        tips.push({
          id: `fan-bldc-${app.id}`,
          applianceId: app.id,
          impact: 'medium',
          unitsSaved: Math.round(savedUnits),
          pkrSaved: savings,
          title:
            lang === 'ur'
              ? `${app.quantity} عام پنکھے BLDC / انورٹر میں بدلیں`
              : `Switch ${app.quantity} ${app.name}${app.quantity > 1 ? 's' : ''} to BLDC`,
          description:
            lang === 'ur'
              ? `BLDC پنکھے صرف 35W بجلی لیتے ہیں اور UPS کا بیک اپ بھی دوگنا کر دیتے ہیں۔`
              : `BLDC fans draw ~35W instead of ${app.watts}W and double your UPS backup time during outages.`,
        });
      }
    }

    // Iron batching tip
    if (lowerName.includes('iron') && app.hours_per_day >= 0.4) {
      const savedUnits = units * 0.35;
      const newBill = calculateBill(Math.max(0, totalUnits - savedUnits)).total;
      const savings = Math.max(0, currentBill - newBill);
      if (savings > 0) {
        tips.push({
          id: `iron-batch-${app.id}`,
          applianceId: app.id,
          impact: 'quick',
          unitsSaved: Math.round(savedUnits),
          pkrSaved: savings,
          title:
            lang === 'ur'
              ? `ہفتے میں ایک ساتھ کپڑے استری کریں`
              : `Batch ironing once or twice a week`,
          description:
            lang === 'ur'
              ? `استری کو روزانہ گرم کرنے کے بجائے ایک ساتھ استعمال کرنے سے ~35% بجلی بچتی ہے۔`
              : `Avoid reheating the iron every day — batching cuts standby heating waste by ~35%.`,
        });
      }
    }

    // Water motor optimization
    if (lowerName.includes('motor') && app.hours_per_day >= 0.5) {
      const savedUnits = units * 0.25;
      const newBill = calculateBill(Math.max(0, totalUnits - savedUnits)).total;
      const savings = Math.max(0, currentBill - newBill);
      if (savings > 0) {
        tips.push({
          id: `motor-opt-${app.id}`,
          applianceId: app.id,
          impact: 'quick',
          unitsSaved: Math.round(savedUnits),
          pkrSaved: savings,
          title:
            lang === 'ur'
              ? `پانی کی موٹر پر ٹائمر / فلوٹ سوئچ لگائیں`
              : `Add an auto float-switch on ${app.name}`,
          description:
            lang === 'ur'
              ? `ٹینک اوور فلو اور غیر ضروری رن ٹائم بند کر کے ~25% یونٹس بچائیں۔`
              : `Eliminate tank overflow and run outside peak hours (6–10 PM) to cut waste by ~25%.`,
        });
      }
    }
  });

  // Always add a slab-drop nudge if near slab boundary
  if (totalUnits > 200 && totalUnits <= 260) {
    const dropUnits = Math.ceil(totalUnits - 200);
    const newBill = calculateBill(200).total;
    tips.unshift({
      id: 'slab-drop-200',
      applianceId: null,
      impact: 'high',
      unitsSaved: dropUnits,
      pkrSaved: Math.max(0, currentBill - newBill),
      title:
        lang === 'ur'
          ? `صرف ${dropUnits} یونٹس کم کر کے محفوظ سلیب (≤200) میں آئیں!`
          : `Cut just ${dropUnits} kWh to drop into the Protected Slab (≤200)!`,
      description:
        lang === 'ur'
          ? `200 یونٹس سے نیچے رہنے پر پورا بل کافی سستا ہو جاتا ہے۔`
          : `Crossing 200 units removes protected rates across your bill. A small drop unlocks huge savings.`,
    });
  } else if (totalUnits > 300 && totalUnits <= 350) {
    const dropUnits = Math.ceil(totalUnits - 300);
    const newBill = calculateBill(300).total;
    tips.unshift({
      id: 'slab-drop-300',
      applianceId: null,
      impact: 'high',
      unitsSaved: dropUnits,
      pkrSaved: Math.max(0, currentBill - newBill),
      title:
        lang === 'ur'
          ? `صرف ${dropUnits} یونٹس بچا کر 300 سے نیچے رہیں`
          : `Trim ${dropUnits} kWh to stay under 300 units`,
      description:
        lang === 'ur'
          ? `300 یونٹس سے اوپر ہر اضافی یونٹ زیادہ مہنگے سلیب میں جاتا ہے۔`
          : `Staying under 300 units avoids the higher mid-tier tariff jump and fixed fee increase.`,
    });
  }

  return tips.sort((a, b) => b.pkrSaved - a.pkrSaved);
}

/** Convert "HH:MM" to minutes from midnight */
export function timeToMinutes(timeStr) {
  const [h, m] = (timeStr || '00:00').split(':').map(Number);
  return h * 60 + (m || 0);
}

/** Get daily total outage hours for an area */
export function getTotalOutageMinutes(schedule = []) {
  return schedule.reduce((sum, slot) => {
    const start = timeToMinutes(slot.start);
    let end = timeToMinutes(slot.end);
    if (end <= start) end += 1440; // crosses midnight
    return sum + (end - start);
  }, 0);
}

/** Compute live power status and countdown minutes for a schedule at a given Date */
export function getPowerStatus(schedule = [], now = new Date()) {
  if (!schedule || schedule.length === 0) {
    return { status: 'exempt', minutesRemaining: null, currentSlot: null, nextSlot: null };
  }

  const nowMins = now.getHours() * 60 + now.getMinutes();

  // Check if currently in an outage slot
  for (const slot of schedule) {
    const start = timeToMinutes(slot.start);
    let end = timeToMinutes(slot.end);
    if (end <= start) {
      // Crosses midnight (e.g., 22:30 to 00:30)
      if (nowMins >= start || nowMins < end) {
        const remaining = nowMins >= start ? 1440 - nowMins + end : end - nowMins;
        return { status: 'off', minutesRemaining: remaining, currentSlot: slot, nextSlot: null };
      }
    } else if (nowMins >= start && nowMins < end) {
      return { status: 'off', minutesRemaining: end - nowMins, currentSlot: slot, nextSlot: null };
    }
  }

  // Otherwise power is ON; find nearest upcoming outage
  let bestDelta = Infinity;
  let nextSlot = null;
  for (const slot of schedule) {
    const start = timeToMinutes(slot.start);
    const delta = start >= nowMins ? start - nowMins : 1440 - nowMins + start;
    if (delta < bestDelta) {
      bestDelta = delta;
      nextSlot = slot;
    }
  }

  return { status: 'on', minutesRemaining: bestDelta, currentSlot: null, nextSlot };
}

/** Format minutes into clean e.g. "2h 15m" */
export function formatDuration(totalMinutes, lang = 'en') {
  if (totalMinutes == null) return '—';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (lang === 'ur') {
    if (hrs === 0) return `${mins} منٹ`;
    if (mins === 0) return `${hrs} گھنٹے`;
    return `${hrs} گھنٹے ${mins} منٹ`;
  }
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/** Format 24h "17:30" into "5:30 PM" */
export function formatTime12(timeStr) {
  const [h, m] = (timeStr || '00:00').split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return `${hr}:${String(m || 0).padStart(2, '0')} ${ampm}`;
}
