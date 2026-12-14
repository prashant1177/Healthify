import { useState } from 'react';
import {
  Activity,
  Droplets,
  LayoutDashboard,
  Leaf,
  Moon,
  Settings,
  Utensils,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'nutrition', label: 'Food & Nutrition', icon: Utensils },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'sleep', label: 'Sleep', icon: Moon },
  { id: 'water', label: 'Water Intake', icon: Droplets },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  onOpenSettings,
  isOpenMobile,
  onCloseMobile,
}) {
  const [avatarError, setAvatarError] = useState(false);

  const handleNavClick = (id) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E6E8E4]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-6 h-18 border-b border-[#ECEEEB]">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('dashboard');
          }}
          className="flex items-center gap-2.5 group"
        >
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#EEF6F0] text-[#65A878] transition-colors group-hover:bg-[#E2F0E6]">
            <Leaf className="w-5 h-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#1A1D1B] whitespace-nowrap">
            Healtyfy
          </span>
        </a>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-xl text-[#646B66] hover:text-[#1A1D1B] hover:bg-[#F3F5F2] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#EEF6F0] text-[#2F6842]'
                  : 'text-[#545B56] hover:text-[#1A1D1B] hover:bg-[#F6F7F5]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-[#65A878]' : 'text-[#7A827C]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[#ECEEEB]">
          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#545B56] hover:text-[#1A1D1B] hover:bg-[#F6F7F5] transition-colors whitespace-nowrap shrink-0"
          >
            <Settings className="w-[18px] h-[18px] shrink-0 text-[#7A827C]" />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* User profile section */}
      <div className="p-4 border-t border-[#ECEEEB]">
        <div className="flex items-center gap-3 px-2 py-1.5">
          {!avatarError ? (
            <img
              src="/src/assets/images/avatar_prashant_1796642849783.jpg"
              alt="Prashant profile portrait"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-10 h-10 rounded-full object-cover border border-[#E6E8E4] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#EEF6F0] text-[#2F6842] font-semibold text-sm flex items-center justify-center border border-[#D4E6D9] shrink-0">
              P
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1A1D1B] truncate">Prashant</p>
            <p className="text-xs text-[#646B66] truncate">Personal Health Dashboard</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Fixed desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile / tablet collapsible drawer */}
      {isOpenMobile && (
        <div
          className="lg:hidden fixed inset-0 z-40 flex bg-[#1A1D1B]/30 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <aside className="w-68 max-w-[82vw] h-full shadow-xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
