import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Bell,
  BellRing,
  Trash2,
  Check,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Power,
} from 'lucide-react';
import { formatTime12, getTotalOutageMinutes, formatDuration } from '../data/karachiData';
import { useLanguage } from '../context/LanguageContext';
import PowerTimeline from '../components/PowerTimeline';

const CATEGORY_BADGES = {
  exempt: {
    key: 'categoryExempt',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  low: {
    key: 'categoryLow',
    className: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  },
  medium: {
    key: 'categoryMedium',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  },
  high: {
    key: 'categoryHigh',
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  },
};

export default function SchedulePage({
  areas,
  selectedArea,
  onSelectArea,
  reminders,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  now,
  showToast,
}) {
  const { t, lang } = useLanguage();
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [minutesBefore, setMinutesBefore] = useState(15);
  const [saving, setSaving] = useState(false);

  const zones = useMemo(() => {
    const unique = new Set(areas.map((a) => a.zone));
    return ['ALL', ...Array.from(unique)];
  }, [areas]);

  const filteredAreas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return areas.filter((a) => {
      const matchesZone = zoneFilter === 'ALL' || a.zone === zoneFilter;
      if (!matchesZone) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        (a.name_ur || '').includes(q) ||
        a.feeder_code.toLowerCase().includes(q) ||
        a.zone.toLowerCase().includes(q)
      );
    });
  }, [areas, search, zoneFilter]);

  const handleSaveReminder = async (e) => {
    e.preventDefault();
    if (!selectedArea) return;
    setSaving(true);
    try {
      await onAddReminder({ area_id: selectedArea.id, minutes_before: Number(minutesBefore) });
      showToast(t('reminderAdded'), 'success');
    } catch (err) {
      showToast(err?.message || 'Error saving reminder', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestNotification = () => {
    const areaName = lang === 'ur' ? selectedArea?.name_ur : selectedArea?.name;
    const msg =
      lang === 'ur'
        ? `الرٹ: ${areaName} میں لوڈشیڈنگ ${minutesBefore} منٹ بعد متوقع ہے۔`
        : `Alert: Load-shedding in ${areaName} starts in ${minutesBefore} minutes.`;

    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(t('brandName'), { body: msg });
        showToast(t('notifGranted'), 'success');
        return;
      }
      if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            new Notification(t('brandName'), { body: msg });
          }
          showToast(msg, 'info');
        });
        return;
      }
    }
    showToast(msg, 'info');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('scheduleTitle')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('scheduleSubtitle')}</p>
      </div>

      {selectedArea && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-500" />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {lang === 'ur' ? selectedArea.name_ur : selectedArea.name}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono" dir="ltr">
                  {t('feeder')}: {selectedArea.feeder_code} •{' '}
                  {lang === 'ur' ? selectedArea.zone_ur : selectedArea.zone}
                </p>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                  (CATEGORY_BADGES[selectedArea.category] || CATEGORY_BADGES.medium).className
                }`}
              >
                {t((CATEGORY_BADGES[selectedArea.category] || CATEGORY_BADGES.medium).key)}
              </span>
            </div>

            <PowerTimeline schedule={selectedArea.schedule || []} now={now} />

            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>{t('dailySlots')}</span>
                <span className="tabular-nums text-amber-600 dark:text-amber-400">
                  {t('dailyOutageTotal')}: {formatDuration(getTotalOutageMinutes(selectedArea.schedule || []), lang)}
                </span>
              </div>
              {(selectedArea.schedule || []).length === 0 ? (
                <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <span>{t('noSlots')}</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedArea.schedule.map((slot, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25"
                    >
                      <span className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        {slot.label}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white" dir="ltr">
                        {formatTime12(slot.start)} – {formatTime12(slot.end)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between gap-5">
            <form onSubmit={handleSaveReminder} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <BellRing className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t('addReminderTitle')}
                </h2>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t('notifyBefore')}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 15, 30, 60].map((min) => (
                    <button
                      type="button"
                      key={min}
                      onClick={() => setMinutesBefore(min)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all tabular-nums ${
                        minutesBefore === min
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-400'
                      }`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {t('saveReminder')}
                </button>
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                >
                  {t('testNotification')}
                </button>
              </div>
            </form>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('yourReminders')} ({reminders.length})
              </h3>
              {reminders.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-2">{t('noReminders')}</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
                  {reminders.map((rem) => {
                    const area = areas.find((a) => a.id === rem.area_id);
                    return (
                      <div
                        key={rem.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {area ? (lang === 'ur' ? area.name_ur : area.name) : rem.area_id}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" />
                            {rem.minutes_before} {t('minutesBefore')}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onToggleReminder(rem.id, !rem.is_active)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors ${
                              rem.is_active
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            {rem.is_active ? t('active') : t('paused')}
                          </button>
                          <button
                            onClick={() => {
                              onDeleteReminder(rem.id);
                              showToast(t('reminderDeleted'), 'info');
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                            aria-label={t('deleteLabel')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchAreaPlaceholder')}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {zones.map((z) => (
            <button
              key={z}
              onClick={() => setZoneFilter(z)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                zoneFilter === z
                  ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-400'
              }`}
            >
              {z === 'ALL' ? t('allZones') : z}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredAreas.map((area) => {
          const isSelected = selectedArea?.id === area.id;
          const badge = CATEGORY_BADGES[area.category] || CATEGORY_BADGES.medium;
          const totalMins = getTotalOutageMinutes(area.schedule || []);
          return (
            <button
              key={area.id}
              onClick={() => onSelectArea(area.id)}
              className={`text-start rounded-2xl p-5 border transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400/60 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {lang === 'ur' ? area.name_ur : area.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5" dir="ltr">
                    {area.feeder_code} • {lang === 'ur' ? area.zone_ur : area.zone}
                  </p>
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}>
                  {t(badge.key)}
                </span>
              </div>

              <div className="flex items-center justify-between w-full pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {t('dailyOutageTotal')}:{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {totalMins === 0 ? '0h' : formatDuration(totalMins, lang)}
                  </strong>
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${
                    isSelected
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  {isSelected ? t('selected') : t('selectThisArea')}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
