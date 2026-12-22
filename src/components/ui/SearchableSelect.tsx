'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SearchableSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  searchText?: string;
  matchFn?: (query: string) => boolean;
}

interface SearchableSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  countLabel?: (shown: number, total: number) => string;
  disabled?: boolean;
  isLoading?: boolean;
  clearable?: boolean;
  error?: string;
  className?: string;
}

interface DropdownRect {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = '-- Pilih --',
  searchPlaceholder = 'Ketik untuk mencari...',
  emptyMessage = 'Tidak ada data yang cocok.',
  countLabel,
  disabled = false,
  isLoading = false,
  clearable = true,
  error,
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [rect, setRect] = useState<DropdownRect | null>(null);

  const triggerWrapRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return options;
    const lower = trimmed.toLowerCase();

    return options.filter((opt) => {
      if (opt.matchFn) return opt.matchFn(trimmed);
      const target = `${opt.label} ${opt.sublabel || ''} ${opt.badge || ''} ${opt.searchText || ''}`.toLowerCase();
      return target.includes(lower);
    });
  }, [options, query]);

  const updatePosition = useCallback(() => {
    const el = triggerWrapRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom - 12;
    const spaceAbove = r.top - 12;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;
    const availableHeight = Math.max(180, Math.min(320, (openUpward ? spaceAbove : spaceBelow) - 8));

    setRect({
      top: openUpward ? undefined : r.bottom + 6,
      bottom: openUpward ? window.innerHeight - r.top + 6 : undefined,
      left: r.left,
      width: r.width,
      maxHeight: availableHeight,
    });
  }, []);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setHighlightedIndex(0);
  }, []);

  const handleSelect = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      closeDropdown();
    },
    [onChange, closeDropdown]
  );

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 0);

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerWrapRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      closeDropdown();
    };

    const handleEscapeCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeDropdown();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscapeCapture, true);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscapeCapture, true);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [isOpen, updatePosition, closeDropdown]);

  const safeHighlightIndex =
    filteredOptions.length === 0 ? -1 : Math.min(highlightedIndex, filteredOptions.length - 1);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredOptions.length === 0) return;
      const next = (safeHighlightIndex + 1) % filteredOptions.length;
      setHighlightedIndex(next);
      listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredOptions.length === 0) return;
      const next = (safeHighlightIndex - 1 + filteredOptions.length) % filteredOptions.length;
      setHighlightedIndex(next);
      listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (safeHighlightIndex >= 0 && filteredOptions[safeHighlightIndex]) {
        handleSelect(filteredOptions[safeHighlightIndex].value);
      }
    }
  };

  const showClear = clearable && !disabled && Boolean(value);

  const dropdownContent =
    isOpen && rect && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: 'fixed',
              top: rect.top,
              bottom: rect.bottom,
              left: rect.left,
              width: rect.width,
              zIndex: 80,
            }}
            className="rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Search Input */}
            <div className="p-2 border-b border-slate-100 bg-slate-50/80 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIndex(0);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  className="w-full pl-9 pr-8 py-2 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setHighlightedIndex(0);
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="Bersihkan kata kunci"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 px-1 text-[11px] text-slate-500">
                {countLabel
                  ? countLabel(filteredOptions.length, options.length)
                  : `Menampilkan ${filteredOptions.length} dari ${options.length} pilihan`}
              </p>
            </div>

            {/* Option List */}
            <div
              ref={listRef}
              style={{ maxHeight: Math.max(120, rect.maxHeight - 72) }}
              className="overflow-y-auto divide-y divide-slate-100"
            >
              {isLoading ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
                  <span>Memuat data...</span>
                </div>
              ) : filteredOptions.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500">
                  {options.length === 0
                    ? emptyMessage
                    : `Tidak ditemukan hasil untuk "${query}".`}
                </div>
              ) : (
                filteredOptions.map((opt, idx) => {
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === safeHighlightIndex;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={twMerge(
                        clsx(
                          'w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-teal-50 text-teal-900'
                            : isHighlighted
                              ? 'bg-slate-100/80 text-slate-900'
                              : 'hover:bg-slate-50 text-slate-700'
                        )
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900 truncate">{opt.label}</div>
                        {opt.sublabel && (
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {opt.sublabel}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {opt.badge && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200/80">
                            {opt.badge}
                          </span>
                        )}
                        {isSelected && <Check className="w-4 h-4 text-teal-600 shrink-0" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={twMerge(clsx('w-full flex flex-col gap-1.5', className))}>
      {label && <label className="text-xs font-semibold text-slate-700">{label}</label>}

      <div ref={triggerWrapRef} className="relative">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={isOpen}
          onClick={() => {
            if (!disabled) setIsOpen((prev) => !prev);
          }}
          className={twMerge(
            clsx(
              'w-full px-3.5 py-2.5 bg-white border rounded-xl text-left text-sm transition duration-150 flex items-center justify-between gap-2',
              showClear ? 'pr-14' : 'pr-9',
              disabled
                ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200'
                : 'cursor-pointer focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20',
              error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200' : 'border-slate-200',
              isOpen && !error && 'border-teal-600 ring-2 ring-teal-500/20'
            )
          )}
        >
          <span className={clsx('truncate', selectedOption ? 'text-slate-900 font-medium' : 'text-slate-400')}>
            {isLoading
              ? 'Memuat daftar...'
              : selectedOption
                ? selectedOption.label
                : placeholder}
          </span>
        </button>

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {showClear && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              title="Hapus pilihan"
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={clsx(
              'w-4 h-4 text-slate-400 pointer-events-none transition-transform',
              isOpen && 'rotate-180'
            )}
          />
        </div>
      </div>

      {dropdownContent}
      {error && <span className="text-xs text-rose-600 font-medium">{error}</span>}
    </div>
  );
};
