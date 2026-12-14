import { useState } from 'react';
import { Plus, Trash2, Utensils } from 'lucide-react';
import { formatTime12Hour, getCurrentTime24 } from '../utils/healthUtils.js';
import { Modal } from './Modal.jsx';

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const FILTER_OPTIONS = ['All', ...MEAL_CATEGORIES];

export function FoodLog({
  entries,
  onAddFood,
  onRemoveFood,
  isModalOpen,
  onOpenModal,
  onCloseModal,
}) {
  const [selectedMealFilter, setSelectedMealFilter] = useState('All');

  // Form state
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState('Breakfast');
  const [quantity, setQuantity] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [time, setTime] = useState(getCurrentTime24());
  const [error, setError] = useState('');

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

  const resetForm = () => {
    setName('');
    setMealType('Breakfast');
    setQuantity('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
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
    const calNum = Number(calories);
    const proNum = Number(protein || 0);
    const carbNum = Number(carbs || 0);
    const fatNum = Number(fats || 0);

    if (!trimmedName) {
      setError('Please enter a food name.');
      return;
    }
    if (!calories || Number.isNaN(calNum) || calNum <= 0) {
      setError('Please enter valid calories greater than 0.');
      return;
    }
    if (proNum < 0 || carbNum < 0 || fatNum < 0) {
      setError('Macronutrient values cannot be negative.');
      return;
    }

    onAddFood({
      name: trimmedName,
      mealType,
      quantity: quantity.trim() || '1 serving',
      calories: Math.round(calNum),
      protein: Number(proNum.toFixed(1)),
      carbs: Number(carbNum.toFixed(1)),
      fats: Number(fatNum.toFixed(1)),
      time: time || getCurrentTime24(),
    });

    resetForm();
    onCloseModal();
  };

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
          onClick={() => {
            setTime(getCurrentTime24());
            onOpenModal();
          }}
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
        {filteredEntries.length === 0 ? (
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

      {/* Add Food Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title="Add Food Entry"
        subtitle="Log a meal or snack to update your daily calories and macros."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F2] border border-[#F5D0CE] text-xs font-medium text-[#A12D23]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="food-name" className="block text-xs font-medium text-[#545B56] mb-1.5">
              Food Name
            </label>
            <input
              id="food-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Oatmeal with Almonds"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="food-meal" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Meal Type
              </label>
              <select
                id="food-meal"
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white"
              >
                {MEAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="food-qty" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Quantity
              </label>
              <input
                id="food-qty"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 1 bowl / 200g"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="food-cal" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Calories (kcal)
              </label>
              <input
                id="food-cal"
                type="number"
                min="1"
                step="1"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="320"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="food-time" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Time Consumed
              </label>
              <input
                id="food-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="food-protein" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Protein (g)
              </label>
              <input
                id="food-protein"
                type="number"
                min="0"
                step="0.1"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="14"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="food-carbs" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Carbs (g)
              </label>
              <input
                id="food-carbs"
                type="number"
                min="0"
                step="0.1"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="42"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="food-fats" className="block text-xs font-medium text-[#545B56] mb-1.5">
                Fats (g)
              </label>
              <input
                id="food-fats"
                type="number"
                min="0"
                step="0.1"
                value={fats}
                onChange={(e) => setFats(e.target.value)}
                placeholder="9"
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
              Add Food
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
