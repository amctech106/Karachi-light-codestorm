import React, { useMemo, useState } from 'react';
import {
  TrendingDown,
  CheckCircle2,
  Circle,
  Lightbulb,
  RotateCcw,
  Calculator,
  Sparkles,
} from 'lucide-react';
import {
  getApplianceMonthlyUnits,
  calculateBill,
  generateSavingTips,
} from '../data/karachiData';
import { useLanguage } from '../context/LanguageContext';

export default function TipsPage({ appliances, onNavigate }) {
  const { t, lang } = useLanguage();
  const [selectedTipIds, setSelectedTipIds] = useState([]);

  const totalUnits = useMemo(
    () => appliances.reduce((sum, a) => sum + getApplianceMonthlyUnits(a), 0),
    [appliances]
  );

  const originalBill = useMemo(() => calculateBill(totalUnits), [totalUnits]);
  const tips = useMemo(() => generateSavingTips(appliances, lang), [appliances, lang]);

  const toggleTip = (id) => {
    setSelectedTipIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedUnitsSaved = useMemo(() => {
    return tips
      .filter((tip) => selectedTipIds.includes(tip.id))
      .reduce((sum, tip) => sum + tip.unitsSaved, 0);
  }, [tips, selectedTipIds]);

  const simulatedBill = useMemo(
    () => calculateBill(Math.max(0, totalUnits - selectedUnitsSaved)),
    [totalUnits, selectedUnitsSaved]
  );

  const totalSavings = Math.max(0, originalBill.total - simulatedBill.total);

  const impactStyles = {
    high: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    quick: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  };

  const impactLabels = {
    high: t('impactHigh'),
    medium: t('impactMedium'),
    quick: t('impactQuick'),
  };

  const habits = ['habit1', 'habit2', 'habit3', 'habit4', 'habit5', 'habit6'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('tipsTitle')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t('tipsSubtitle')}</p>
        </div>
        {selectedTipIds.length > 0 && (
          <button
            onClick={() => setSelectedTipIds([])}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('resetScenarios')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('originalBill')}
          </span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
            {t('rsLabel')} {originalBill.total.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {originalBill.units.toLocaleString()} {t('unitsLabel')}
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-5 shadow-lg shadow-emerald-500/20">
          <span className="text-xs font-semibold opacity-90 flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4" />
            {t('totalScenarioSavings')}
          </span>
          <div className="text-2xl font-extrabold tabular-nums mt-1">
            {t('rsLabel')} {totalSavings.toLocaleString()}
          </div>
          <div className="text-xs opacity-90 tabular-nums mt-0.5">
            -{Math.round(selectedUnitsSaved)} {t('unitsLabel')} {t('perMonth')}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-500/40 p-5 shadow-sm">
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {t('simulatedBill')}
          </span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums mt-1">
            {t('rsLabel')} {simulatedBill.total.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
            {simulatedBill.units.toLocaleString()} {t('unitsLabel')} • {t(simulatedBill.slabKey)}
          </div>
        </div>
      </div>

      {tips.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4">
          <Lightbulb className="w-10 h-10 text-amber-500 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {t('noTipsYet')}
          </p>
          <button
            onClick={() => onNavigate('calculator')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition-colors"
          >
            <Calculator className="w-4 h-4" />
            {t('goToCalculator')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.map((tip) => {
            const isApplied = selectedTipIds.includes(tip.id);
            return (
              <button
                key={tip.id}
                onClick={() => toggleTip(tip.id)}
                className={`text-start rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 ${
                  isApplied
                    ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400/60 shadow-sm'
                }`}
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        impactStyles[tip.impact]
                      }`}
                    >
                      {impactLabels[tip.impact]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {isApplied ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                      )}
                      {isApplied ? t('applied') : t('applyScenario')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {tip.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tip.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800 w-full">
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    -{tip.unitsSaved} {t('unitsLabel')} {t('perMonth')}
                  </span>
                  <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {t('rsLabel')} {tip.pkrSaved.toLocaleString()} {t('perMonth')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          {t('dailyHabitsTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {habits.map((key) => (
            <div
              key={key}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {t(key)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
