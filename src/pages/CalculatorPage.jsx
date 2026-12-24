import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  RotateCcw,
  BookmarkPlus,
  Sparkles,
  Calculator,
  Clock,
  ReceiptText,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import {
  APPLIANCE_PRESETS,
  CATEGORY_COLORS,
  getApplianceMonthlyUnits,
  calculateBill,
} from '../data/karachiData';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const CATEGORIES = [
  { id: 'cooling', key: 'catCooling' },
  { id: 'lighting', key: 'catLighting' },
  { id: 'kitchen', key: 'catKitchen' },
  { id: 'laundry', key: 'catLaundry' },
  { id: 'electronics', key: 'catElectronics' },
  { id: 'other', key: 'catOther' },
];

export default function CalculatorPage({
  appliances,
  onAddAppliance,
  onUpdateAppliance,
  onDeleteAppliance,
  onLoadDefaults,
  onClearAll,
  estimates,
  onSaveEstimate,
  onDeleteEstimate,
  showToast,
}) {
  const { t, lang } = useLanguage();
  const { isDark } = useTheme();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('cooling');
  const [watts, setWatts] = useState(100);
  const [quantity, setQuantity] = useState(1);
  const [hours, setHours] = useState(4);
  const [monthLabel, setMonthLabel] = useState(() =>
    new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
  );
  const [savingSnap, setSavingSnap] = useState(false);

  const totalUnits = useMemo(
    () => appliances.reduce((sum, a) => sum + getApplianceMonthlyUnits(a), 0),
    [appliances]
  );

  const bill = useMemo(() => calculateBill(totalUnits), [totalUnits]);

  const categoryData = useMemo(() => {
    const map = {};
    appliances.forEach((a) => {
      const units = getApplianceMonthlyUnits(a);
      map[a.category] = (map[a.category] || 0) + units;
    });
    return Object.entries(map)
      .filter(([, val]) => val > 0)
      .map(([cat, value]) => ({
        name: t(CATEGORIES.find((c) => c.id === cat)?.key || 'catOther'),
        value: Math.round(value * 10) / 10,
        color: CATEGORY_COLORS[cat] || '#64748b',
      }));
  }, [appliances, t]);

  const handleQuickAdd = async (preset) => {
    await onAddAppliance({
      name: preset.name,
      category: preset.category,
      watts: preset.watts,
      quantity: 1,
      hours_per_day: preset.defaultHours,
    });
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddAppliance({
      name: name.trim(),
      category,
      watts: Math.max(1, Number(watts)),
      quantity: Math.max(1, Number(quantity)),
      hours_per_day: Math.min(24, Math.max(0, Number(hours))),
    });
    setName('');
  };

  const handleSaveSnapshot = async () => {
    setSavingSnap(true);
    try {
      await onSaveEstimate({
        month_label: monthLabel.trim() || 'Monthly Estimate',
        total_units: bill.units,
        estimated_bill: bill.total,
        source: 'calculator',
        ai_summary: null,
      });
      showToast(t('snapshotSaved'), 'success');
    } catch (err) {
      showToast(err?.message || 'Could not save snapshot', 'error');
    } finally {
      setSavingSnap(false);
    }
  };

  const slabBadgeClass = {
    emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    orange: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    red: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
  }[bill.slabColor];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t('calcTitle')}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('calcSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('quickAddPresets')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {APPLIANCE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleQuickAdd(preset)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-500/15 border border-slate-200 dark:border-slate-700 hover:border-amber-400 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-500" />
                  <span>{lang === 'ur' ? preset.name_ur : preset.name}</span>
                  <span className="text-[10px] text-slate-400 tabular-nums" dir="ltr">
                    {preset.watts}W
                  </span>
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCustomSubmit}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4"
          >
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t('addCustomTitle')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {t('applianceName')}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('applianceNamePlaceholder')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {t('category')}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {t(c.key)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  {t('watts')}
                </label>
                <input
                  type="number"
                  min={1}
                  value={watts}
                  onChange={(e) => setWatts(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t('quantity')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {t('hoursPerDay')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    step="0.5"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t('addAppliance')}
            </button>
          </form>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-amber-500" />
                {t('yourAppliances')} ({appliances.length})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={onLoadDefaults}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t('loadDefaults')}
                </button>
                {appliances.length > 0 && (
                  <button
                    onClick={onClearAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('clearAll')}
                  </button>
                )}
              </div>
            </div>

            {appliances.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                {t('noAppliances')}
              </div>
            ) : (
              <div className="space-y-3">
                {appliances.map((item) => {
                  const units = Math.round(getApplianceMonthlyUnits(item) * 10) / 10;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#64748b' }}
                          />
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {item.name}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                              {item.watts}W • {units} {t('unitsLabel')} {t('perMonth')}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => onDeleteAppliance(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                          aria-label={t('deleteLabel')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 w-12">
                            {t('qtyLabel')}:
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                onUpdateAppliance(item.id, {
                                  quantity: Math.max(1, item.quantity - 1),
                                })
                              }
                              className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm hover:border-amber-400"
                            >
                              -
                            </button>
                            <span className="w-7 text-center text-sm font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                onUpdateAppliance(item.id, { quantity: item.quantity + 1 })
                              }
                              className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm hover:border-amber-400"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <input
                            type="range"
                            min="0.5"
                            max="24"
                            step="0.5"
                            value={item.hours_per_day}
                            onChange={(e) =>
                              onUpdateAppliance(item.id, {
                                hours_per_day: Number(e.target.value),
                              })
                            }
                            className="flex-1 accent-amber-500"
                          />
                          <span className="text-xs font-bold tabular-nums w-16 text-end">
                            {item.hours_per_day} {t('perDay')}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="xl:col-span-4 space-y-6 xl:sticky xl:top-24">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-md space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t('billBreakdown')}
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${slabBadgeClass}`}>
                {t(bill.slabKey)}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <div className="text-xs font-bold opacity-80">{t('totalEstimated')}</div>
              <div className="text-3xl font-extrabold tabular-nums tracking-tight mt-1">
                {t('rsLabel')} {bill.total.toLocaleString()}
              </div>
              <div className="text-xs font-semibold opacity-85 mt-1 tabular-nums">
                {bill.units.toLocaleString()} {t('unitsLabel')} {t('perMonth')}
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <Row label={t('baseEnergyCost')} value={`${t('rsLabel')} ${bill.energyCost.toLocaleString()}`} />
              <Row label={t('fpaEstimate')} value={`${t('rsLabel')} ${bill.fpa.toLocaleString()}`} />
              <Row label={t('meterRent')} value={`${t('rsLabel')} ${bill.meterFee.toLocaleString()}`} />
              <Row label={t('taxesEstimate')} value={`${t('rsLabel')} ${bill.taxes.toLocaleString()}`} />
            </div>

            {categoryData.length > 0 && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  {t('costByCategory')}
                </h3>
                <div className="h-44 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={68}
                        paddingAngle={3}
                      >
                        {categoryData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          borderColor: isDark ? '#334155' : '#e2e8f0',
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                        formatter={(val) => [`${val} kWh`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 justify-center mt-1">
                  {categoryData.map((item) => (
                    <span
                      key={item.name}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name} ({item.value})
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2.5">
              <input
                type="text"
                value={monthLabel}
                onChange={(e) => setMonthLabel(e.target.value)}
                placeholder={t('monthLabelPlaceholder')}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                onClick={handleSaveSnapshot}
                disabled={savingSnap || bill.units === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 disabled:opacity-50 text-white dark:text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <BookmarkPlus className="w-4 h-4" />
                {t('saveSnapshot')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-amber-500" />
          {t('billHistory')} ({estimates.length})
        </h2>
        {estimates.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('noHistory')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {estimates.map((est) => (
              <div
                key={est.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {est.month_label}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        est.source === 'gemini_scan'
                          ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {est.source === 'gemini_scan' && <Sparkles className="w-2.5 h-2.5" />}
                      {est.source === 'gemini_scan' ? t('sourceAi') : t('sourceCalc')}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteEstimate(est.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors"
                    aria-label={t('deleteLabel')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {t('rsLabel')} {Number(est.estimated_bill).toLocaleString()}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {Number(est.total_units).toLocaleString()} {t('unitsLabel')}
                  </span>
                </div>
                {est.ai_summary && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 border-t border-slate-200/70 dark:border-slate-700 pt-2 leading-relaxed">
                    {est.ai_summary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-bold text-slate-900 dark:text-white tabular-nums">{value}</span>
    </div>
  );
}
