import React, { useRef, useState } from 'react';
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  Trash2,
  Loader2,
  BookmarkPlus,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import { analyzeBillImage, getSampleBillAnalysis } from '../services/geminiService';
import { useLanguage } from '../context/LanguageContext';

export default function AiReaderPage({ onSaveEstimate, showToast }) {
  const { t, lang } = useLanguage();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('bb_gemini_key') || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = (selected) => {
    if (!selected) return;
    setFile(selected);
    setError('');
    const url = URL.createObjectURL(selected);
    setPreviewUrl(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith('image/')) {
      handleFileChange(dropped);
    }
  };

  const handleClearImage = () => {
    setFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleApiKeyChange = (val) => {
    setApiKey(val);
    sessionStorage.setItem('bb_gemini_key', val);
  };

  const handleAnalyze = async () => {
    setError('');
    if (!file) {
      setError(t('aiErrorMissingImage'));
      return;
    }

    setLoading(true);
    try {
      const data = await analyzeBillImage({ file, apiKey, lang });
      setResult(data);
    } catch (err) {
      setError(err?.message === 'MISSING_KEY' ? t('aiErrorMissingKey') : err?.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleSampleDemo = () => {
    setError('');
    setLoading(true);
    setTimeout(() => {
      setResult(getSampleBillAnalysis(lang));
      setLoading(false);
    }, 600);
  };

  const handleSaveToHistory = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await onSaveEstimate({
        month_label: result.month_label || 'AI Bill Scan',
        total_units: Number(result.units) || 0,
        estimated_bill: Number(result.total_amount) || 0,
        source: 'gemini_scan',
        ai_summary: result.summary,
      });
      showToast(t('aiSaved'), 'success');
    } catch (err) {
      showToast(err?.message || 'Error saving explanation', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-700 dark:text-violet-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {t('aiBadge')}
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('aiTitle')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
            {t('aiSubtitle')}
          </p>
        </div>
        <button
          onClick={handleSampleDemo}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-sm shadow-lg shadow-violet-500/20 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          {t('trySampleBill')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-500 dark:hover:border-amber-500 transition-colors p-6 text-center space-y-4"
          >
            {previewUrl ? (
              <div className="space-y-3">
                <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 max-h-72 flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Uploaded electricity bill"
                    className="max-h-72 w-auto object-contain"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate font-medium">{file?.name}</span>
                  <button
                    onClick={handleClearImage}
                    className="inline-flex items-center gap-1 text-rose-500 hover:underline font-semibold shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t('removeImage')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-6 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('uploadBillTitle')}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {t('uploadBillHint')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
                >
                  <ImageIcon className="w-4 h-4" />
                  {t('chooseImage')}
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
            <details className="group">
              <summary className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer list-none">
                <span className="flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                  {t('geminiKeyLabel')}
                </span>
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  {apiKey ? '●' : '+'}
                </span>
              </summary>
              <div className="pt-3 space-y-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => handleApiKeyChange(e.target.value)}
                  dir="ltr"
                  placeholder={t('geminiKeyPlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t('geminiKeyHint')}</p>
              </div>
            </details>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('analyzing')}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {t('analyzeWithAi')}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm min-h-[340px] flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-500" />
              {t('aiResultTitle')}
            </h2>
            {result?.isSample && (
              <span className="px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[11px] font-bold">
                {t('sampleBillNote')}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
              <p className="text-sm font-medium">{t('analyzing')}</p>
            </div>
          ) : !result ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 text-slate-400 dark:text-slate-500 py-10">
              <Sparkles className="w-10 h-10 opacity-50" />
              <p className="text-sm max-w-sm">{t('aiSummaryPlaceholder')}</p>
            </div>
          ) : (
            <div className="space-y-5 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
                  <div className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                    {t('extractedUnits')}
                  </div>
                  <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {Number(result.units || 0).toLocaleString()} {t('unitsLabel')}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                    {t('extractedTotal')}
                  </div>
                  <div className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {t('rsLabel')} {Number(result.total_amount || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              {result.charges_breakdown?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t('billBreakdown')}
                  </h3>
                  <ul className="space-y-2">
                    {result.charges_breakdown.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.saving_tips?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t('navTips')}
                  </h3>
                  <ul className="space-y-2">
                    {result.saving_tips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200 p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10"
                      >
                        <Lightbulb className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={handleSaveToHistory}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-slate-800 dark:hover:bg-amber-400 disabled:opacity-60 text-white dark:text-slate-950 font-bold text-sm transition-colors"
              >
                <BookmarkPlus className="w-4 h-4" />
                {t('saveAiSummary')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
