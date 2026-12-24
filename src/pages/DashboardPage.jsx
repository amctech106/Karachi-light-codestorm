import React, { useMemo } from 'react';
import {
  Zap,
  ZapOff,
  TrendingDown,
  Calculator,
  Bell,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ReceiptText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  getApplianceMonthlyUnits,
  calculateBill,
  generateSavingTips,
  getPowerStatus,
  getTotalOutageMinutes,
  formatDuration,
  CATEGORY_COLORS,
} from '../data/karachiData';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import PowerTimeline from '../components/PowerTimeline';

export default function DashboardPage({
  selectedArea,
  appliances,
  reminders,
  estimates,
  now,
  onNavigate,
}) {
  const { t, lang, isRtl } = useLanguage();
  const { isDark } = useTheme();
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const powerStatus = useMemo(
    () => getPowerStatus(selectedArea?.schedule || [], now),
    [selectedArea, now]
  );

  const totalOutageMins = useMemo(
    () => getTotalOutageMinutes(selectedArea?.schedule || []),
    [selectedArea]
  );

  const totalUnits = useMemo(
    () => appliances.reduce((sum, a) => sum + getApplianceMonthlyUnits(a), 0),
    [appliances]
  );

  const bill = useMemo(() => calculateBill(totalUnits), [totalUnits]);

  const tips = useMemo(() => generateSavingTips(appliances, lang), [appliances, lang]);
  const maxSavings = useMemo(
    () => tips.slice(0, 3).reduce((sum, item) => sum + item.pkrSaved, 0),
    [tips]
  );

  const topConsumers = useMemo(() => {
    return [...appliances]
      .map((a) => ({
        name: a.name.length > 16 ? `${a.name.slice(0, 15)}…` : a.name,
        fullName: a.name,
        units: Math.round(getApplianceMonthlyUnits(a) * 10) / 10,
        category: a.category,
      }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 5);
  }, [appliances]);

  const activeRemindersCount = reminders.filter((r) => r.is_active).length;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/80 dark:from-slate-900 dark:via-[#0F172A] dark:to-amber-950/50 text-white p-6 md:p-8 shadow-xl">
        <div className="absolute inset-0 energy-grid opacity-40 pointer-events-none" />
        <div className="absolute -top-24 -end-24 w-72 h-72 rounded-full bg-amber-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{t('brandTagline')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              {t('welcomeTitle')}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {t('welcomeSubtitle')}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => onNavigate('calculator')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition-all"
              >
                <Calculator className="w-4 h-4" />
                {t('openCalculator')}
              </button>
              <button
                onClick={() => onNavigate('ai-reader')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm backdrop-blur-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                {t('scanBill')}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    {t('selectedArea')}
                  </span>
                  <h2 className="text-lg font-bold leading-snug">
                    {lang === 'ur' ? selectedArea?.name_ur : selectedArea?.name}
                  </h2>
                  <p className="text-xs text-slate-300 font-mono" dir="ltr">
                    {selectedArea?.feeder_code} • {lang === 'ur' ? selectedArea?.zone_ur : selectedArea?.zone}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('schedule')}
                  className="shrink-0 text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
                >
                  {t('changeArea')}
                </button>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/40 border border-white/10">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    powerStatus.status === 'off'
                      ? 'bg-rose-500/20 text-rose-400'
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {powerStatus.status === 'off' ? (
                    <ZapOff className="w-6 h-6" />
                  ) : powerStatus.status === 'exempt' ? (
                    <ShieldCheck className="w-6 h-6" />
                  ) : (
                    <Zap className="w-6 h-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-slate-300">{t('powerStatus')}</div>
                  <div className="font-bold text-sm sm:text-base">
                    {powerStatus.status === 'off'
                      ? t('powerOff')
                      : powerStatus.status === 'exempt'
                      ? t('noLoadShedding')
                      : t('powerOn')}
                  </div>
                  <div className="text-xs text-amber-300 tabular-nums mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {powerStatus.status === 'exempt'
                      ? t('allDayPower')
                      : powerStatus.status === 'off'
                      ? `${t('restoresIn')}: ${formatDuration(powerStatus.minutesRemaining, lang)}`
                      : `${t('nextOutageIn')}: ${formatDuration(powerStatus.minutesRemaining, lang)}`}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>{t('dailyOutageTotal')}</span>
                <span className="font-bold text-white tabular-nums">
                  {totalOutageMins === 0 ? '0h' : formatDuration(totalOutageMins, lang)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<ReceiptText className="w-5 h-5" />}
          accent="amber"
          label={t('estMonthlyBill')}
          value={`${t('rsLabel')} ${bill.total.toLocaleString()}`}
          sub={t(bill.slabKey)}
        />
        <KpiCard
          icon={<Zap className="w-5 h-5" />}
          accent="sky"
          label={t('monthlyUnits')}
          value={`${bill.units.toLocaleString()} ${t('unitsLabel')}`}
          sub={`${appliances.length} ${lang === 'ur' ? 'آلات شامل' : 'appliances'}`}
        />
        <KpiCard
          icon={<TrendingDown className="w-5 h-5" />}
          accent="emerald"
          label={t('potentialSavings')}
          value={`${t('rsLabel')} ${Math.round(maxSavings).toLocaleString()}`}
          sub={t('perMonth')}
        />
        <KpiCard
          icon={<Bell className="w-5 h-5" />}
          accent="violet"
          label={t('activeReminders')}
          value={`${activeRemindersCount}`}
          sub={`${estimates.length} ${t('savedSnapshots')}`}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {t('todayTimeline')}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'ur' ? selectedArea?.name_ur : selectedArea?.name} ({selectedArea?.feeder_code})
              </p>
            </div>
            <button
              onClick={() => onNavigate('schedule')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline shrink-0"
            >
              {t('setReminder')}
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <PowerTimeline schedule={selectedArea?.schedule || []} now={now} />

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <QuickTile
              icon={<Bell className="w-4 h-4 text-violet-500" />}
              title={t('navSchedule')}
              onClick={() => onNavigate('schedule')}
            />
            <QuickTile
              icon={<TrendingDown className="w-4 h-4 text-emerald-500" />}
              title={t('navTips')}
              onClick={() => onNavigate('tips')}
            />
            <QuickTile
              icon={<Sparkles className="w-4 h-4 text-amber-500" />}
              title={t('navAiReader')}
              onClick={() => onNavigate('ai-reader')}
            />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {t('topConsumers')}
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('unitsLabel')} {t('perMonth')}
            </span>
          </div>

          {topConsumers.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 text-sm text-slate-500 dark:text-slate-400">
              <p>{t('noAppliances')}</p>
              <button
                onClick={() => onNavigate('calculator')}
                className="mt-3 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
              >
                {t('openCalculator')}
              </button>
            </div>
          ) : (
            <div className="h-56 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topConsumers}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                >
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={105}
                    tick={{ fontSize: 11, fill: isDark ? '#e2e8f0' : '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.04)' }}
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#ffffff',
                      borderColor: isDark ? '#334155' : '#e2e8f0',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: isDark ? '#f8fafc' : '#0f172a',
                    }}
                    formatter={(value) => [`${value} kWh`, 'Monthly']}
                  />
                  <Bar dataKey="units" radius={[0, 8, 8, 0]} barSize={20}>
                    {topConsumers.map((entry, idx) => (
                      <Cell key={idx} fill={CATEGORY_COLORS[entry.category] || '#f59e0b'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <p className="text-center text-xs text-slate-500 dark:text-slate-500">
        {t('demoDisclaimer')}
      </p>
    </div>
  );
}

function KpiCard({ icon, label, value, sub, accent }) {
  const accentStyles = {
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    violet: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  };
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accentStyles[accent]}`}>
          {icon}
        </div>
      </div>
      <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">
        {value}
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub}</div>
    </div>
  );
}

function QuickTile({ icon, title, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-amber-50 dark:hover:bg-amber-500/10 border border-slate-200/80 dark:border-slate-700/80 hover:border-amber-400/50 transition-all text-sm font-semibold text-slate-700 dark:text-slate-200"
    >
      {icon}
      <span className="truncate">{title}</span>
    </button>
  );
}
