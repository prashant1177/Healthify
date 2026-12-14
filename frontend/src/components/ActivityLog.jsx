import { useState } from 'react';
import { Activity, Plus, Trash2 } from 'lucide-react';
import { formatTime12Hour, getCurrentTime24 } from '../utils/healthUtils.js';
import { Modal } from './Modal.jsx';

const ACTIVITY_TYPES = ['Cardio', 'Strength', 'Sports', 'Mobility', 'Other'];

export function ActivityLog({
  entries,
  onAddActivity,
  onRemoveActivity,
  isModalOpen,
  onOpenModal,
  onCloseModal,
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState('Cardio');
  const [duration, setDuration] = useState('');
  const [caloriesBurned, setCaloriesBurned] = useState('');
  const [time, setTime] = useState(getCurrentTime24());
  const [error, setError] = useState('');

  const totalMinutes = entries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalBurned = entries.reduce((sum, e) => sum + e.caloriesBurned, 0);

  const resetForm = () => {
    setName('');
    setType('Cardio');
    setDuration('');
    setCaloriesBurned('');
    setTime(getCurrentTime24());
    setError('');
  };

  const handleClose = () => {
    setError('');
    onCloseModal();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const durNum = Number(duration);
    const calNum = Number(caloriesBurned);

    if (!trimmedName) {
      setError('Please enter an activity name.');
      return;
    }
    if (!duration || Number.isNaN(durNum) || durNum <= 0) {
      setError('Please enter a valid duration in minutes.');
      return;
    }
    if (!caloriesBurned || Number.isNaN(calNum) || calNum <= 0) {
      setError('Please enter calories burned greater than 0.');
      return;
    }

    onAddActivity({
      name: trimmedName,
      type,
      durationMinutes: Math.round(durNum),
      caloriesBurned: Math.round(calNum),
      time: time || getCurrentTime24(),
    });

    resetForm();
    onCloseModal();
  };

  return (
    <section
      id="activity"
      className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#1A1D1B]">Today&apos;s Activity Log</h2>
          <p className="mt-0.5 text-xs text-[#646B66] tabular-nums">
            {entries.length} {entries.length === 1 ? 'session' : 'sessions'} · {totalMinutes} min ·{' '}
            {totalBurned.toLocaleString()} kcal burned
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTime(getCurrentTime24());
            onOpenModal();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF6F0] hover:bg-[#E1EFE5] text-[#2F6842] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Activity</span>
        </button>
      </div>

      {/* Entries list */}
      <div className="mt-4 divide-y divide-[#ECEEEB] flex-1">
        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto w-10 h-10 rounded-xl bg-[#F4F6F3] text-[#7A827C] flex items-center justify-center mb-3">
              <Activity className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-[#1A1D1B]">No activities logged today</p>
            <p className="mt-1 text-xs text-[#646B66]">
              Record a workout, walk, or sport session to track active burn.
            </p>
          </div>
        ) : (
          entries.map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex items-center justify-between gap-3 group"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1A1D1B] truncate">
                  {item.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#646B66]">
                  <span>{item.type}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.durationMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatTime12Hour(item.time)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-semibold text-[#1A1D1B] tabular-nums">
                  {item.caloriesBurned} kcal
                </span>

                <button
                  type="button"
                  onClick={() => onRemoveActivity(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="p-1.5 rounded-lg text-[#9AA19C] hover:text-[#B9382C] hover:bg-[#FDF2F2] transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Activity Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title="Add Activity Entry"
        subtitle="Log physical exercise to update your daily calories burned."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0CE] text-xs font-medium text-[#A12D23]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="act-name" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Activity Name
            </label>
            <input
              id="act-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning Run or Cycling"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="act-type" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Activity Type
              </label>
              <select
                id="act-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="act-time" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Time
              </label>
              <input
                id="act-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="act-duration" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Duration (minutes)
              </label>
              <input
                id="act-duration"
                type="number"
                min="1"
                step="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="act-calories" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Calories Burned (kcal)
              </label>
              <input
                id="act-calories"
                type="number"
                min="1"
                step="1"
                value={caloriesBurned}
                onChange={(e) => setCaloriesBurned(e.target.value)}
                placeholder="220"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#545B56] hover:bg-[#F3F5F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#65A878] hover:bg-[#559668] text-white text-xs font-semibold transition-colors"
            >
              Add Activity
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
