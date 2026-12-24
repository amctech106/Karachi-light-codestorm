import React from 'react';
import { timeToMinutes, formatTime12 } from '../data/karachiData';
import { useLanguage } from '../context/LanguageContext';

/** Renders a 24-hour power bar mapping outage slots and the current time position. */
export default function PowerTimeline({ schedule = [], now = new Date() }) {
  const { t } = useLanguage();
  const totalMins = 1440;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const nowPercent = (nowMins / totalMins) * 100;

  // Split outage slots that cross midnight into two segments within 0..1440 minutes
  const segments = [];
  schedule.forEach((slot) => {
    const start = timeToMinutes(slot.start);
    const end = timeToMinutes(slot.end);
    if (end <= start) {
      segments.push({ start, end: 1440, label: `${formatTime12(slot.start)} – ${formatTime12(slot.end)}` });
      if (end > 0) {
        segments.push({ start: 0, end, label: `${formatTime12(slot.start)} – ${formatTime12(slot.end)}` });
      }
    } else {
      segments.push({ start, end, label: `${formatTime12(slot.start)} – ${formatTime12(slot.end)}` });
    }
  });

  const hourMarks = [0, 4, 8, 12, 16, 20, 24];

  return (
    <div className="space-y-2.5" dir="ltr">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-500" />
          {t('onLabel')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-500" />
          {t('offLabel')}
        </span>
      </div>

      <div className="relative h-9 rounded-xl overflow-hidden bg-emerald-500/20 dark:bg-emerald-500/15 border border-emerald-500/30">
        {segments.map((seg, i) => {
          const left = (seg.start / totalMins) * 100;
          const width = ((seg.end - seg.start) / totalMins) * 100;
          return (
            <div
              key={i}
              title={seg.label}
              style={{ left: `${left}%`, width: `${width}%` }}
              className="absolute inset-y-0 bg-gradient-to-b from-amber-400 to-amber-600 dark:from-amber-500 dark:to-orange-600 border-x border-amber-200/50 dark:border-amber-900/50 flex items-center justify-center overflow-hidden"
            >
              {width > 6 && (
                <span className="text-[10px] font-bold text-slate-950/80 uppercase tracking-tight">
                  OFF
                </span>
              )}
            </div>
          );
        })}

        {/* Vertical marker positioned at the current minute of the day */}
        <div
          style={{ left: `${nowPercent}%` }}
          className="absolute inset-y-0 w-0.5 bg-slate-900 dark:bg-white shadow-sm z-10"
          title={`Now: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        >
          <span className="absolute -top-1 -left-1.5 w-3.5 h-3.5 rounded-full bg-slate-900 dark:bg-white border-2 border-amber-400 shadow" />
        </div>
      </div>

      <div className="flex justify-between text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
        {hourMarks.map((h) => (
          <span key={h}>
            {h === 0 || h === 24 ? '12a' : h === 12 ? '12p' : h < 12 ? `${h}a` : `${h - 12}p`}
          </span>
        ))}
      </div>
    </div>
  );
}
