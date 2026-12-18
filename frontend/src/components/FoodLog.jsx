import { useEffect, useState } from 'react';
import { Plus, Trash2, Utensils } from 'lucide-react';
import { formatTime12Hour } from '../utils/healthUtils.js';
import axiosInstance from '../axiosInstance.js';
import { FoodLogForm } from './FoodLogForm.jsx';

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const FILTER_OPTIONS = ['All', ...MEAL_CATEGORIES];

export function FoodLog({
  entries,
  onEntriesChange,
  onAddFood,
  onRemoveFood,
  isModalOpen,
  onOpenModal,
  onCloseModal,
}) {
  const [selectedMealFilter, setSelectedMealFilter] = useState('All');
  const [isLoadingEntries, setIsLoadingEntries] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isCurrent = true;

    const fetchTodayEntries = async () => {
      try {
        const now = new Date();
        const date = new Date(
          now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);
        const { data } = await axiosInstance.get('/food/log', {
          params: { date },
        });

        if (!isCurrent) return;
        onEntriesChange(data.map((item) => ({
          id: item.id,
          foodId: item.food_id,
          name: item.name,
          mealType: item.meal_type,
          quantity: `${item.quantity_grams} g`,
          calories: Number(item.calories),
          protein: Number(item.protein),
          carbs: Number(item.carbs),
          fats: Number(item.fat),
          fiber: Number(item.fiber),
          time: item.time,
        })));
        setLoadError('');
      } catch (err) {
        console.error('Failed to fetch today’s food log:', err);
        if (isCurrent) setLoadError('Could not load today’s food log.');
      } finally {
        if (isCurrent) setIsLoadingEntries(false);
      }
    };

    fetchTodayEntries();
    return () => {
      isCurrent = false;
    };
  }, [onEntriesChange]);

  const filteredEntries =
    selectedMealFilter === 'All'
      ? entries
      : entries.filter((e) => e.mealType === selectedMealFilter);

  const totals = entries.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fats: acc.fats + item.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  return (
    <section
      id="nutrition"
      className="bg-white rounded-2xl border border-[#E6E8E4] p-6 shadow-[0_1px_2px_rgba(26,29,27,0.03)] flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[#1A1D1B]">Today&apos;s Food Log</h2>
          <p className="mt-0.5 text-xs text-[#646B66] tabular-nums">
            {totals.calories.toLocaleString()} kcal · P {totals.protein.toFixed(0)}g · C{' '}
            {totals.carbs.toFixed(0)}g · F {totals.fats.toFixed(0)}g
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF6F0] hover:bg-[#E1EFE5] text-[#2F6842] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Food</span>
        </button>
      </div>

      {/* Meal filter segmented bar */}
      <div className="mt-4 flex flex-wrap items-center gap-1 p-1 bg-[#F4F6F3] rounded-xl self-start">
        {FILTER_OPTIONS.map((option) => {
          const active = selectedMealFilter === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => setSelectedMealFilter(option)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#1A1D1B] shadow-[0_1px_2px_rgba(26,29,27,0.06)]'
                  : 'text-[#646B66] hover:text-[#1A1D1B]'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Entries list */}
      <div className="mt-4 divide-y divide-[#ECEEEB] flex-1">
        {loadError && (
          <p role="alert" className="py-2 text-xs text-[#A12D23]">
            {loadError}
          </p>
        )}
        {isLoadingEntries && entries.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#646B66]">
            Loading today&apos;s food log…
          </p>
        ) : filteredEntries.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto w-10 h-10 rounded-xl bg-[#F4F6F3] text-[#7A827C] flex items-center justify-center mb-3">
              <Utensils className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-[#1A1D1B]">
              {entries.length === 0
                ? 'No meals logged today'
                : `No ${selectedMealFilter.toLowerCase()} items logged`}
            </p>
            <p className="mt-1 text-xs text-[#646B66]">
              Add a meal or snack to track calories and macros.
            </p>
          </div>
        ) : (
          filteredEntries.map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex items-start justify-between gap-3 group"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#1A1D1B] truncate">
                  {item.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#646B66]">
                  <span>{item.mealType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.quantity}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatTime12Hour(item.time)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right tabular-nums">
                  <p className="text-sm font-semibold text-[#1A1D1B]">
                    {item.calories} kcal
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7A827C]">
                    P {item.protein}g · C {item.carbs}g · F {item.fats}g
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveFood(item.id)}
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

      <FoodLogForm
        isOpen={isModalOpen}
        onClose={onCloseModal}
        onAddFood={onAddFood}
      />
    </section>
  );
}