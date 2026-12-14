import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Calendar,
  ChevronDown,
  Droplets,
  Menu,
  Moon,
  Plus,
  Utensils,
} from 'lucide-react';

export function DashboardHeader({
  todayDateText,
  onOpenMenu,
  onQuickAddFood,
  onQuickAddActivity,
  onQuickAddWater,
  onQuickAddSleep,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E6E8E4]">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="lg:hidden mt-0.5 p-2.5 rounded-xl bg-white border border-[#E6E8E4] text-[#1A1D1B] hover:bg-[#F3F5F2] transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1A1D1B] leading-snug">
            Good morning, Prashant 👋
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#646B66]">
            <span>Here&apos;s your health overview for today.</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#C5CBC6]">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#545B56] font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#65A878]" />
              <span>{todayDateText}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Primary Add Entry action with clean dropdown */}
      <div className="relative self-start sm:self-auto shrink-0" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#65A878] hover:bg-[#559668] active:bg-[#4B875D] text-white text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Entry</span>
          <ChevronDown
            className={`w-4 h-4 opacity-90 transition-transform duration-150 ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-[#E6E8E4] shadow-[0_12px_28px_-8px_rgba(26,29,27,0.14)] py-1.5 z-30"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onQuickAddFood();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1A1D1B] hover:bg-[#F5F7F4] transition-colors text-left"
            >
              <Utensils className="w-4 h-4 text-[#65A878]" />
              <span>Log Food</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onQuickAddActivity();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1A1D1B] hover:bg-[#F5F7F4] transition-colors text-left"
            >
              <Activity className="w-4 h-4 text-[#65A878]" />
              <span>Log Activity</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onQuickAddWater();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1A1D1B] hover:bg-[#F5F7F4] transition-colors text-left"
            >
              <Droplets className="w-4 h-4 text-[#65A878]" />
              <span>Log Water Intake</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onQuickAddSleep();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1A1D1B] hover:bg-[#F5F7F4] transition-colors text-left"
            >
              <Moon className="w-4 h-4 text-[#65A878]" />
              <span>Log Sleep Record</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
