import { useEffect, useState } from 'react';
import { Edit3, Moon, Plus } from 'lucide-react';
import {
  calculateSleepMinutes,
  formatMinutesToDuration,
  formatTime12Hour,
  getDateOffsets,
  getSleepTimelineRange,
} from '../utils/healthUtils.js';
import { Modal } from './Modal.jsx';

const QUALITY_OPTIONS = ['Poor', 'Fair', 'Good', 'Excellent'];

export function SleepTracker({
  records,
  sleepGoalHours,
  onSaveSleep,
  externalModalDayKey,
  onClearExternalModal,
}) {
  const [editingDayKey, setEditingDayKey] = useState(null);
  const [bedtime, setBedtime] = useState('23:30');
  const [wakeTime, setWakeTime] = useState('06:50');
  const [quality, setQuality] = useState('Good');
  const [error, setError] = useState('');

  const activeModalDayKey = editingDayKey ?? externalModalDayKey ?? null;

  const { todayIso, yesterdayIso } = getDateOffsets();

  const todayRecord = records.find((r) => r.dayKey === 'today');
  const yesterdayRecord = records.find((r) => r.dayKey === 'yesterday');

  const openEditorForDay = (dayKey) => {
    const existing = records.find((r) => r.dayKey === dayKey);
    if (existing) {
      setBedtime(existing.bedtime);
      setWakeTime(existing.wakeTime);
      setQuality(existing.quality ?? '');
    } else {
      setBedtime(dayKey === 'today' ? '23:30' : '23:15');
      setWakeTime(dayKey === 'today' ? '06:50' : '07:00');
      setQuality('Good');
    }
    setError('');
    setEditingDayKey(dayKey);
  };

  useEffect(() => {
    if (externalModalDayKey) {
      const existing = records.find((r) => r.dayKey === externalModalDayKey);
      if (existing) {
        setBedtime(existing.bedtime);
        setWakeTime(existing.wakeTime);
        setQuality(existing.quality ?? '');
      } else {
        setBedtime('23:30');
        setWakeTime('07:00');
        setQuality('Good');
      }
      setError('');
    }
  }, [externalModalDayKey, records]);

  const closeModal = () => {
    setEditingDayKey(null);
    setError('');
    if (onClearExternalModal) onClearExternalModal();
  };

  const previewDurationMin = calculateSleepMinutes(bedtime, wakeTime);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeModalDayKey) return;
    if (!bedtime || !wakeTime) {
      setError('Please select both bedtime and wake-up time.');
      return;
    }
    const durationMin = calculateSleepMinutes(bedtime, wakeTime);
    if (durationMin <= 0 || durationMin > 20 * 60) {
      setError('Please check bedtime and wake-up time values.');
      return;
    }

    onSaveSleep({
      dayKey: activeModalDayKey,
      dateLabel: activeModalDayKey === 'today' ? 'Today' : 'Yesterday',
      isoDate: activeModalDayKey === 'today' ? todayIso : yesterdayIso,
      bedtime,
      wakeTime,
      quality: quality || undefined,
    });

    closeModal();
  };

  const renderSleepRow = (dayKey, label, isoDate, record) => {
    const durationMin = record ? calculateSleepMinutes(record.bedtime, record.wakeTime) : 0;
    const timeline = record
      ? getSleepTimelineRange(record.bedtime, record.wakeTime)
      : null;

    return (
      <div key={dayKey} className="py-4 first:pt-0 last:pb-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#1A1D1B]">{label}</span>
              <span aria-hidden="true" className="text-[#C5CBC6]">
                ·
              </span>
              <span className="text-xs text-[#646B66] tabular-nums">{isoDate}</span>
            </div>

            {record ? (
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#646B66] tabular-nums">
                <span>
                  {formatTime12Hour(record.bedtime)} – {formatTime12Hour(record.wakeTime)}
                </span>
                {record.quality && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Quality: {record.quality}</span>
                  </>
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-[#7A827C]">No sleep record added yet</p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {record && (
              <span className="text-sm font-bold text-[#1A1D1B] tabular-nums">
                {formatMinutesToDuration(durationMin)}
              </span>
            )}
            <button
              type="button"
              onClick={() => openEditorForDay(dayKey)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DCE0DA] hover:bg-[#F5F7F4] text-xs font-medium text-[#1A1D1B] transition-colors whitespace-nowrap shrink-0"
            >
              {record ? (
                <>
                  <Edit3 className="w-3.5 h-3.5 text-[#646B66]" />
                  <span>Edit</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 text-[#65A878]" />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Visual sleep timeline (8 PM to 11 AM) */}
        {record && timeline && (
          <div className="mt-3">
            <div className="relative h-2.5 w-full rounded-full bg-[#F1F2F7] overflow-hidden">
              <div
                className="absolute top-0 bottom-0 rounded-full bg-[#636BAE] transition-all duration-300"
                style={{
                  left: `${timeline.leftPercent}%`,
                  width: `${timeline.widthPercent}%`,
                }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-[#8E9590] tabular-nums">
              <span>8 PM</span>
              <span>12 AM</span>
              <span>4 AM</span>
              <span>8 AM</span>
              <span>11 AM</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section
      id="sleep"
      className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#1A1D1B]">Sleep Tracker</h2>
            <p className="mt-0.5 text-xs text-[#646B66] tabular-nums">
              Goal: {sleepGoalHours}h per night · Log or edit yesterday &amp; today
            </p>
          </div>
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#F0F1FA] text-[#636BAE] shrink-0">
            <Moon className="w-4 h-4" />
          </span>
        </div>

        {/* Today & Yesterday Sleep Rows */}
        <div className="mt-5 divide-y divide-[#ECEEEB]">
          {renderSleepRow('today', 'Today', todayIso, todayRecord)}
          {renderSleepRow('yesterday', 'Yesterday', yesterdayIso, yesterdayRecord)}
        </div>
      </div>

      {/* Quick actions footer */}
      <div className="mt-5 pt-4 border-t border-[#ECEEEB] flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#646B66]">
          Overnight sessions crossing midnight calculate automatically.
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditorForDay('yesterday')}
            className="px-3 py-1.5 rounded-xl bg-[#F4F6F3] hover:bg-[#EAECE8] text-xs font-medium text-[#1A1D1B] transition-colors whitespace-nowrap shrink-0"
          >
            {yesterdayRecord ? 'Edit Yesterday' : '+ Add Yesterday'}
          </button>
          <button
            type="button"
            onClick={() => openEditorForDay('today')}
            className="px-3 py-1.5 rounded-xl bg-[#EEF6F0] hover:bg-[#E1EFE5] text-xs font-semibold text-[#2F6842] transition-colors whitespace-nowrap shrink-0"
          >
            {todayRecord ? 'Edit Today' : '+ Add Today'}
          </button>
        </div>
      </div>

      {/* Add / Edit Sleep Modal */}
      <Modal
        isOpen={Boolean(activeModalDayKey)}
        onClose={closeModal}
        title={
          activeModalDayKey === 'yesterday'
            ? "Yesterday's Sleep Record"
            : "Today's Sleep Record"
        }
        subtitle={`Sleep date: ${
          activeModalDayKey === 'yesterday' ? yesterdayIso : todayIso
        }`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0CE] text-xs font-medium text-[#A12D23]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="sleep-bedtime" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Bedtime
              </label>
              <input
                id="sleep-bedtime"
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="sleep-waketime" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Wake-up Time
              </label>
              <input
                id="sleep-waketime"
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
              />
            </div>
          </div>

          <div className="px-4 py-3 rounded-xl bg-[#F7F8F6] border border-[#E6E8E4] flex items-center justify-between">
            <span className="text-xs font-medium text-[#545B56]">Calculated Duration</span>
            <span className="text-sm font-bold text-[#1A1D1B] tabular-nums">
              {formatMinutesToDuration(previewDurationMin)}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#545B56] mb-1.5">
              Sleep Quality (optional)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {QUALITY_OPTIONS.map((q) => {
                const selected = quality === q;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(selected ? '' : q)}
                    className={`py-2 rounded-xl text-xs font-medium border transition-colors ${
                      selected
                        ? 'bg-[#EEF6F0] border-[#65A878] text-[#2F6842]'
                        : 'bg-white border-[#DCE0DA] text-[#545B56] hover:bg-[#F5F7F4]'
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#545B56] hover:bg-[#F3F5F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#65A878] hover:bg-[#559668] text-white text-xs font-semibold transition-colors"
            >
              Save Sleep Record
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
