import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Droplets, Plus, Trash2 } from 'lucide-react';
import { formatTime12Hour, getCurrentTime24 } from '../utils/healthUtils.js';

const QUICK_AMOUNTS = [250, 500, 750];

export function WaterTracker({
  entries,
  targetMl,
  onAddWater,
  onRemoveWater,
  customInputRef,
}) {
  const [customMl, setCustomMl] = useState('');
  const [customError, setCustomError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const timerRef = useRef(null);

  const totalMl = entries.reduce((sum, e) => sum + e.amountMl, 0);
  const totalL = (totalMl / 1000).toFixed(2).replace(/\.00$/, '.0').replace(/(\.\d)0$/, '$1');
  const targetL = (targetMl / 1000).toFixed(1);
  const percent = Math.min(100, Math.round((totalMl / Math.max(1, targetMl)) * 100));
  const remainingMl = Math.max(0, targetMl - totalMl);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerAdd = (amountMl) => {
    const nowTime = getCurrentTime24();
    onAddWater(amountMl, nowTime);
    const nextTotalL = ((totalMl + amountMl) / 1000).toFixed(2).replace(/0$/, '');
    setConfirmation(`Added ${amountMl} ml · Today's total ${nextTotalL} L`);
    setCustomError('');

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setConfirmation('');
    }, 3500);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const parsed = Number(customMl);
    if (!customMl || Number.isNaN(parsed) || parsed <= 0 || parsed > 5000) {
      setCustomError('Enter an amount between 1 and 5000 ml.');
      return;
    }
    triggerAdd(Math.round(parsed));
    setCustomMl('');
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <section
      id="water"
      className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#1A1D1B]">Water Intake Tracker</h2>
            <p className="mt-0.5 text-xs text-[#646B66]">
              Stay hydrated throughout the day
            </p>
          </div>
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#EDF5FA] text-[#4C91B8] shrink-0">
            <Droplets className="w-4 h-4" />
          </span>
        </div>

        {/* Circular progress + summary numbers */}
        <div className="mt-5 flex items-center gap-5">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="#EDF2F5"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="#4C91B8"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="text-base font-bold text-[#1A1D1B]">{percent}%</span>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-bold text-[#1A1D1B]">{totalL} L</span>
              <span className="text-sm text-[#7A827C]">/ {targetL} L target</span>
            </div>
            <p className="mt-1 text-xs text-[#646B66] tabular-nums">
              {remainingMl === 0
                ? 'Daily hydration goal reached'
                : `${remainingMl.toLocaleString()} ml remaining today`}
            </p>

            {/* Linear bar */}
            <div className="mt-3 w-full h-1.5 rounded-full bg-[#EDF2F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#4C91B8] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick-add buttons */}
        <div className="mt-6">
          <p className="text-xs font-medium text-[#545B56] mb-2">Quick Add</p>
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_AMOUNTS.map((ml) => (
              <button
                key={ml}
                type="button"
                onClick={() => triggerAdd(ml)}
                className="px-3.5 py-2 rounded-xl border border-[#DCE4E8] bg-[#F7FAFC] hover:bg-[#EAF3F8] hover:border-[#BDD6E4] text-xs font-semibold text-[#2A5D7A] transition-colors tabular-nums whitespace-nowrap shrink-0"
              >
                +{ml}ml
              </button>
            ))}
          </div>
        </div>

        {/* Custom amount form */}
        <form onSubmit={handleCustomSubmit} className="mt-3">
          <div className="flex items-center gap-2">
            <input
              ref={customInputRef}
              type="number"
              min="1"
              max="5000"
              step="10"
              value={customMl}
              onChange={(e) => {
                setCustomMl(e.target.value);
                if (customError) setCustomError('');
              }}
              placeholder="Custom amount (ml)"
              aria-label="Custom water amount in milliliters"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-[#DCE0DA] text-xs text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#65A878] hover:bg-[#559668] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
          {customError && (
            <p className="mt-1.5 text-xs text-[#A12D23] font-medium">{customError}</p>
          )}
        </form>

        {/* Confirmation message */}
        {confirmation && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#EEF6F0] text-[#2F6842] text-xs font-medium"
          >
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{confirmation}</span>
          </div>
        )}
      </div>

      {/* Collapsible Water Intake History */}
      <div className="mt-5 pt-4 border-t border-[#ECEEEB]">
        <button
          type="button"
          onClick={() => setShowHistory((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-semibold text-[#545B56] hover:text-[#1A1D1B] transition-colors py-1"
        >
          <span>Today&apos;s Water History ({entries.length})</span>
          {showHistory ? (
            <ChevronUp className="w-4 h-4 text-[#7A827C]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#7A827C]" />
          )}
        </button>

        {showHistory && (
          <div className="mt-2 max-h-44 overflow-y-auto divide-y divide-[#ECEEEB]">
            {entries.length === 0 ? (
              <p className="py-3 text-xs text-[#7A827C]">No water entries logged yet today.</p>
            ) : (
              entries
                .slice()
                .reverse()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="py-2 flex items-center justify-between gap-2 text-xs group"
                  >
                    <div className="flex items-center gap-2 text-[#545B56] tabular-nums">
                      <span className="font-semibold text-[#1A1D1B]">{entry.amountMl} ml</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTime12Hour(entry.time)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveWater(entry.id)}
                      aria-label={`Remove ${entry.amountMl} ml entry`}
                      className="p-1 rounded-lg text-[#9AA19C] hover:text-[#B9382C] hover:bg-[#FDF2F2] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
