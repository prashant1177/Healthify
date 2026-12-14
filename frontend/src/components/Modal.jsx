import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({ isOpen, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1D1B]/35 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6E8E4] shadow-[0_16px_40px_-12px_rgba(26,29,27,0.16)] overflow-hidden transition-all duration-150">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#ECEEEB]">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold text-[#1A1D1B] leading-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs text-[#646B66]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 -mr-1.5 -mt-1 rounded-xl text-[#646B66] hover:text-[#1A1D1B] hover:bg-[#F3F5F2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
