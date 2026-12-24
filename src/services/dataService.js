import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { DEFAULT_KARACHI_AREAS, DEFAULT_HOME_APPLIANCES } from '../data/karachiData';

const KEYS = {
  reminders: 'bb_reminders',
  appliances: 'bb_appliances',
  estimates: 'bb_bill_estimates',
  selectedArea: 'bb_selected_area',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function genId(prefix) {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Persist the active Karachi area ID in localStorage
export function getSavedAreaId() {
  return localStorage.getItem(KEYS.selectedArea) || null;
}

export function saveSelectedAreaId(areaId) {
  if (areaId) localStorage.setItem(KEYS.selectedArea, areaId);
}

// Fetch public area schedules from Supabase, falling back to bundled defaults
export async function fetchAreas() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('areas')
      .select('*')
      .order('name', { ascending: true });

    if (!error && Array.isArray(data) && data.length > 0) {
      return { data, fromSupabase: true };
    }
    if (error) {
      console.warn('Supabase areas fallback:', error.message);
    }
  }
  return { data: DEFAULT_KARACHI_AREAS, fromSupabase: false };
}

// Reminder CRUD using Supabase when authenticated or localStorage otherwise
export async function fetchReminders(user) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error && data) return data;
    console.warn('Supabase reminders fallback:', error?.message);
  }
  return readLocal(KEYS.reminders, []);
}

export async function createReminder(user, payload) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('reminders')
      .insert({
        user_id: user.id,
        area_id: payload.area_id,
        minutes_before: payload.minutes_before,
        is_active: true,
      })
      .select()
      .single();
    if (!error && data) return data;
    throw error;
  }

  const next = {
    id: genId('rem'),
    area_id: payload.area_id,
    minutes_before: payload.minutes_before,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  const existing = readLocal(KEYS.reminders, []);
  const updated = [next, ...existing];
  writeLocal(KEYS.reminders, updated);
  return next;
}

export async function toggleReminderStatus(user, id, is_active) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('reminders')
      .update({ is_active })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (!error && data) return data;
    throw error;
  }

  const existing = readLocal(KEYS.reminders, []);
  const updated = existing.map((r) => (r.id === id ? { ...r, is_active } : r));
  writeLocal(KEYS.reminders, updated);
  return updated.find((r) => r.id === id);
}

export async function deleteReminder(user, id) {
  if (isSupabaseConfigured && supabase && user) {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }

  const existing = readLocal(KEYS.reminders, []);
  writeLocal(
    KEYS.reminders,
    existing.filter((r) => r.id !== id)
  );
}

// Appliance CRUD using Supabase when authenticated or localStorage otherwise
export async function fetchAppliances(user) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('appliances')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });
    if (!error && data) return data;
    console.warn('Supabase appliances fallback:', error?.message);
  }
  const local = readLocal(KEYS.appliances, null);
  if (local === null) {
    writeLocal(KEYS.appliances, DEFAULT_HOME_APPLIANCES);
    return DEFAULT_HOME_APPLIANCES;
  }
  return local;
}

export async function createAppliance(user, payload) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('appliances')
      .insert({
        user_id: user.id,
        name: payload.name,
        category: payload.category,
        watts: Number(payload.watts),
        quantity: Number(payload.quantity),
        hours_per_day: Number(payload.hours_per_day),
      })
      .select()
      .single();
    if (!error && data) return data;
    throw error;
  }

  const next = {
    id: genId('app'),
    ...payload,
    watts: Number(payload.watts),
    quantity: Number(payload.quantity),
    hours_per_day: Number(payload.hours_per_day),
    created_at: new Date().toISOString(),
  };
  const existing = readLocal(KEYS.appliances, []);
  writeLocal(KEYS.appliances, [...existing, next]);
  return next;
}

export async function updateAppliance(user, id, patch) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('appliances')
      .update(patch)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();
    if (!error && data) return data;
    throw error;
  }

  const existing = readLocal(KEYS.appliances, []);
  const updated = existing.map((a) => (a.id === id ? { ...a, ...patch } : a));
  writeLocal(KEYS.appliances, updated);
  return updated.find((a) => a.id === id);
}

export async function deleteAppliance(user, id) {
  if (isSupabaseConfigured && supabase && user) {
    const { error } = await supabase
      .from('appliances')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }

  const existing = readLocal(KEYS.appliances, []);
  writeLocal(
    KEYS.appliances,
    existing.filter((a) => a.id !== id)
  );
}

export async function replaceAllAppliances(user, list) {
  if (isSupabaseConfigured && supabase && user) {
    await supabase.from('appliances').delete().eq('user_id', user.id);
    if (list.length === 0) return [];
    const rows = list.map((item) => ({
      user_id: user.id,
      name: item.name,
      category: item.category,
      watts: Number(item.watts),
      quantity: Number(item.quantity),
      hours_per_day: Number(item.hours_per_day),
    }));
    const { data, error } = await supabase.from('appliances').insert(rows).select();
    if (error) throw error;
    return data || [];
  }

  writeLocal(KEYS.appliances, list);
  return list;
}

// Bill estimate CRUD for calculator snapshots and Gemini AI scans
export async function fetchBillEstimates(user) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('bill_estimates')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (!error && data) return data;
    console.warn('Supabase bill_estimates fallback:', error?.message);
  }
  return readLocal(KEYS.estimates, []);
}

export async function createBillEstimate(user, payload) {
  if (isSupabaseConfigured && supabase && user) {
    const { data, error } = await supabase
      .from('bill_estimates')
      .insert({
        user_id: user.id,
        month_label: payload.month_label,
        total_units: Number(payload.total_units),
        estimated_bill: Number(payload.estimated_bill),
        source: payload.source || 'calculator',
        ai_summary: payload.ai_summary || null,
      })
      .select()
      .single();
    if (!error && data) return data;
    throw error;
  }

  const next = {
    id: genId('bill'),
    month_label: payload.month_label,
    total_units: Number(payload.total_units),
    estimated_bill: Number(payload.estimated_bill),
    source: payload.source || 'calculator',
    ai_summary: payload.ai_summary || null,
    created_at: new Date().toISOString(),
  };
  const existing = readLocal(KEYS.estimates, []);
  writeLocal(KEYS.estimates, [next, ...existing]);
  return next;
}

export async function deleteBillEstimate(user, id) {
  if (isSupabaseConfigured && supabase && user) {
    const { error } = await supabase
      .from('bill_estimates')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) throw error;
    return;
  }

  const existing = readLocal(KEYS.estimates, []);
  writeLocal(
    KEYS.estimates,
    existing.filter((e) => e.id !== id)
  );
}
