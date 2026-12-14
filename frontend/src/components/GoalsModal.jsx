import { useEffect, useState } from 'react';
import { Modal } from './Modal.jsx';

export function GoalsModal({
  isOpen,
  onClose,
  goals,
  onSaveGoals,
  onResetDemoData,
}) {
  const [caloriesIntake, setCaloriesIntake] = useState(String(goals.caloriesIntake));
  const [waterIntakeL, setWaterIntakeL] = useState(String(goals.waterIntakeMl / 1000));
  const [sleepHours, setSleepHours] = useState(String(goals.sleepHours));
  const [caloriesBurned, setCaloriesBurned] = useState(String(goals.caloriesBurned));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCaloriesIntake(String(goals.caloriesIntake));
      setWaterIntakeL(String(goals.waterIntakeMl / 1000));
      setSleepHours(String(goals.sleepHours));
      setCaloriesBurned(String(goals.caloriesBurned));
      setError('');
    }
  }, [isOpen, goals]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const calIn = Number(caloriesIntake);
    const waterL = Number(waterIntakeL);
    const sleepH = Number(sleepHours);
    const calBurn = Number(caloriesBurned);

    if (
      Number.isNaN(calIn) ||
      calIn < 800 ||
      Number.isNaN(waterL) ||
      waterL < 0.5 ||
      Number.isNaN(sleepH) ||
      sleepH < 3 ||
      Number.isNaN(calBurn) ||
      calBurn < 50
    ) {
      setError('Please enter realistic positive values for your daily goals.');
      return;
    }

    onSaveGoals({
      caloriesIntake: Math.round(calIn),
      waterIntakeMl: Math.round(waterL * 1000),
      sleepHours: Number(sleepH.toFixed(1)),
      caloriesBurned: Math.round(calBurn),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Daily Health Targets"
      subtitle="Customize your personal nutrition, hydration, sleep, and activity goals."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0CE] text-xs font-medium text-[#A12D23]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="goal-cal-in" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Daily Calories (kcal)
            </label>
            <input
              id="goal-cal-in"
              type="number"
              min="800"
              step="50"
              value={caloriesIntake}
              onChange={(e) => setCaloriesIntake(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="goal-water" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Water Target (L)
            </label>
            <input
              id="goal-water"
              type="number"
              min="0.5"
              step="0.1"
              value={waterIntakeL}
              onChange={(e) => setWaterIntakeL(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="goal-sleep" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Sleep Goal (hours)
            </label>
            <input
              id="goal-sleep"
              type="number"
              min="3"
              max="14"
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="goal-cal-burn" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Active Burn Goal (kcal)
            </label>
            <input
              id="goal-cal-burn"
              type="number"
              min="50"
              step="25"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#ECEEEB]">
          <button
            type="button"
            onClick={() => {
              onResetDemoData();
              onClose();
            }}
            className="text-xs font-medium text-[#646B66] hover:text-[#1A1D1B] underline underline-offset-4 transition-colors"
          >
            Reset sample data
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#545B56] hover:bg-[#F3F5F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#65A878] hover:bg-[#559668] text-white text-xs font-semibold transition-colors"
            >
              Save Goals
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
