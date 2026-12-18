import { useEffect, useRef, useState } from 'react';
import { getCurrentTime24 } from '../utils/healthUtils.js';
import axiosInstance from '../axiosInstance.js';
import { Modal } from './Modal.jsx';

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export function FoodLogForm({ isOpen, onClose, onAddFood }) {
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState('Breakfast');
  const [quantity, setQuantity] = useState(100);
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [fiber, setFiber] = useState('');
  const [time, setTime] = useState(getCurrentTime24());
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const selectedFoodRef = useRef(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    if (isOpen) setTime(getCurrentTime24());
  }, [isOpen]);

  const resetForm = () => {
    setName('');
    setMealType('Breakfast');
    setQuantity(100);
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
    setFiber('');
    setTime(getCurrentTime24());
    setError('');
    selectedFoodRef.current = null;
    setDebouncedSearch('');
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveIndex(-1);
  };

  const handleClose = () => {
    setError('');
    setShowSuggestions(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const calNum = Number(calories);
    const proNum = Number(protein || 0);
    const carbNum = Number(carbs || 0);
    const fatNum = Number(fats || 0);
    const fiberNum = Number(fiber || 0);
    const quantityNum = Number(quantity);

    if (!trimmedName) {
      setError('Please enter a food name.');
      return;
    }
    if (calories === '' || Number.isNaN(calNum) || calNum < 0) {
      setError('Please enter valid calories.');
      return;
    }
    if (quantity === '' || Number.isNaN(quantityNum) || quantityNum < 0) {
      setError('Please enter a quantity of 0 grams or more.');
      return;
    }
    if (proNum < 0 || carbNum < 0 || fatNum < 0 || fiberNum < 0) {
      setError('Macronutrient values cannot be negative.');
      return;
    }

    try {
      setIsSaving(true);
      setError('');
      const now = new Date();
      const selectedDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
      ).toISOString().slice(0, 10);
      const { data } = await axiosInstance.post('/food/log', {
        food_id: selectedFoodRef.current?.id ?? null,
        name: trimmedName,
        meal_type: mealType,
        selected_date: selectedDate,
        quantity_grams: quantityNum,
        calories: calNum,
        protein: proNum,
        carbs: carbNum,
        fat: fatNum,
        fiber: fiberNum,
        time: time || getCurrentTime24(),
      });

      onAddFood({
        id: data.id,
        foodId: data.food_id,
        name: data.name,
        mealType: data.meal_type,
        quantity: `${data.quantity_grams} g`,
        calories: Number(data.calories),
        protein: Number(data.protein),
        carbs: Number(data.carbs),
        fats: Number(data.fat),
        fiber: Number(data.fiber),
        time: data.time,
      });
      resetForm();
      onClose();
    } catch (err) {
      console.error('Failed to save food log:', err);
      setError('Could not save this food log. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(name), 400);
    return () => clearTimeout(timer);
  }, [name]);

  useEffect(() => {
    const query = debouncedSearch.trim();
    if (selectedFoodRef.current?.name === debouncedSearch) return;

    if (!query) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const controller = new AbortController();
    const searchFood = async () => {
      try {
        setIsSearching(true);
        const { data } = await axiosInstance.get('/food/search', {
          params: { name: query },
          signal: controller.signal,
        });
        setSuggestions(data);
        setActiveIndex(-1);
        setShowSuggestions(data.length > 0);
      } catch (err) {
        if (err.code !== 'ERR_CANCELED') {
          console.error('Search failed:', err);
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    };

    searchFood();
    return () => controller.abort();
  }, [debouncedSearch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNameChange = (e) => {
    setName(e.target.value);
    selectedFoodRef.current = null;
    setShowSuggestions(true);
  };

  const loadFoodDetails = async (food, quantityGrams) => {
    try {
      setIsLoadingDetails(true);
      const { data } = await axiosInstance.get(`/food/${food.id}`, {
        params: { quantity: Number(quantityGrams) },
      });

      setCalories(data.calories != null ? String(data.calories) : '');
      setProtein(data.protein != null ? String(data.protein) : '');
      setCarbs(data.carbs != null ? String(data.carbs) : '');
      setFats(data.fat != null ? String(data.fat) : '');
      setFiber(data.fiber != null ? String(data.fiber) : '');
    } catch (err) {
      console.error('Failed to fetch food details:', err);
      setError('Could not load nutrition details. You can enter calories manually.');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;
    setQuantity(value);
    if (selectedFoodRef.current && Number(value) >= 0) {
      loadFoodDetails(selectedFoodRef.current, value);
    }
  };

  const handleSelectSuggestion = (food) => {
    selectedFoodRef.current = food;
    setName(food.name);
    setShowSuggestions(false);
    setSuggestions([]);
    setError('');
    loadFoodDetails(food, quantity);
  };

  const handleNameKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelectSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      setShowSuggestions(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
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

        <div ref={searchBoxRef} className="relative">
          <label htmlFor="food-name" className="block text-xs font-medium text-[#545B56] mb-1.5">
            Food Name
          </label>
          <input
            id="food-name"
            type="text"
            value={name}
            onChange={handleNameChange}
            onKeyDown={handleNameKeyDown}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="e.g., Oatmeal with Almonds"
            autoComplete="off"
            role="combobox"
            aria-expanded={showSuggestions}
            aria-autocomplete="list"
            aria-controls="food-suggestions"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] placeholder:text-[#9AA19C] bg-white"
            autoFocus
          />

          {(isSearching || isLoadingDetails) && (
            <span className="absolute right-3 top-[34px] text-[11px] text-[#7A827C]">
              {isLoadingDetails ? 'Loading…' : 'Searching…'}
            </span>
          )}

          {showSuggestions && suggestions.length > 0 && (
            <ul
              id="food-suggestions"
              role="listbox"
              className="absolute z-20 left-0 right-0 mt-1 max-h-56 overflow-auto bg-white border border-[#DCE0DA] rounded-xl shadow-lg py-1"
            >
              {suggestions.map((food, index) => (
                <li
                  key={food.id}
                  role="option"
                  aria-selected={index === activeIndex}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectSuggestion(food);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={`px-3.5 py-2 text-sm cursor-pointer ${
                    index === activeIndex
                      ? 'bg-[#EEF6F0] text-[#2F6842]'
                      : 'text-[#1A1D1B]'
                  }`}
                >
                  {food.name}
                </li>
              ))}
            </ul>
          )}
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
              Quantity (g)
            </label>
            <input
              id="food-qty"
              type="number"
              min="0"
              step="1"
              value={quantity}
              onChange={handleQuantityChange}
              placeholder="100"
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
              min="0"
              step="0.1"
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
            <p className="block text-xs font-medium text-[#545B56] mb-1.5">Protein (g)</p>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums">
              {protein || '—'}
            </div>
          </div>
          <div>
            <p className="block text-xs font-medium text-[#545B56] mb-1.5">Carbs (g)</p>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums">
              {carbs || '—'}
            </div>
          </div>
          <div>
            <p className="block text-xs font-medium text-[#545B56] mb-1.5">Fiber (g)</p>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums">
              {fiber || '—'}
            </div>
          </div>
          <div>
            <p className="block text-xs font-medium text-[#545B56] mb-1.5">Fats (g)</p>
            <div className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE0DA] text-sm text-[#1A1D1B] bg-white tabular-nums">
              {fats || '—'}
            </div>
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
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl bg-[#65A878] hover:bg-[#559668] text-white text-xs font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving…' : 'Add Food'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
