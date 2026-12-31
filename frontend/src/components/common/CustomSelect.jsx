import { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

/**
 * Reusable professional SaaS dropdown select with keyboard support,
 * optional search filter for long option lists, and light/dark parity.
 */
export default function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  icon: Icon = null,
  searchable,
  variant = 'default',
  size = 'md',
  disabled = false,
  className = '',
  menuClassName = '',
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const shouldShowSearch = searchable ?? options.length > 7;

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        String(opt.label || '').toLowerCase().includes(q) ||
        String(opt.description || '').toLowerCase().includes(q)
    );
  }, [options, searchQuery]);

  const closeMenu = () => {
    setOpen(false);
    setSearchQuery('');
  };

  useEffect(() => {
    if (!open) return undefined;

    if (shouldShowSearch) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    }

    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearchQuery('');
      }
    }

    function handleEscape(e) {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearchQuery('');
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, shouldShowSearch]);

  const handleSelect = (optValue) => {
    onChange?.(optValue);
    closeMenu();
  };

  const toggleMenu = () => {
    if (disabled) return;
    if (open) {
      closeMenu();
    } else {
      setOpen(true);
    }
  };

  const sizeStyles =
    size === 'xs'
      ? 'px-2.5 py-1 text-[11px] rounded-lg gap-1.5'
      : size === 'sm'
      ? 'px-3 py-1.5 text-xs rounded-xl gap-2'
      : 'px-3.5 py-2.5 text-xs sm:text-sm rounded-xl gap-2.5';

  const variantStyles =
    variant === 'glass'
      ? 'bg-white/10 hover:bg-white/15 border border-white/25 text-white shadow-sm backdrop-blur-md focus:ring-2 focus:ring-white/30'
      : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100 shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || placeholder}
        onClick={toggleMenu}
        className={`w-full flex items-center justify-between font-medium transition-all outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeStyles} ${variantStyles}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {Icon && (
            <Icon
              className={`shrink-0 ${
                size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
              } ${variant === 'glass' ? 'text-indigo-200' : 'text-slate-400'}`}
            />
          )}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`shrink-0 transition-transform duration-200 ${
            size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
          } ${variant === 'glass' ? 'text-white/80' : 'text-slate-400'} ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 mt-2 min-w-full w-max max-w-[320px] rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/15 dark:shadow-black/50 overflow-hidden ${menuClassName}`}
        >
          {shouldShowSearch && (
            <div className="p-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search options..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matching options
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 font-medium'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{opt.label}</div>
                      {opt.description && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {opt.description}
                        </div>
                      )}
                    </div>
                    {opt.badge !== undefined && opt.badge !== null && (
                      <span className="shrink-0 rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {opt.badge}
                      </span>
                    )}
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
