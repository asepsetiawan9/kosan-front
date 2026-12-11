'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page?: number;
  total: number;
  from?: number | null;
  to?: number | null;
}

interface PaginationBarProps {
  meta?: PaginationMeta | null;
  displayedCount: number;
  itemLabel?: string;
  onPageChange?: (page: number) => void;
  perPage?: number;
  onPerPageChange?: (perPage: number) => void;
  perPageOptions?: number[];
  className?: string;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  meta,
  displayedCount,
  itemLabel = 'data',
  onPageChange,
  perPage,
  onPerPageChange,
  perPageOptions = [10, 20, 30, 50, 100],
  className = '',
}) => {
  const total = meta?.total ?? displayedCount;
  const currentPage = meta?.current_page ?? 1;
  const lastPage = Math.max(meta?.last_page ?? 1, 1);
  const effectivePerPage = perPage ?? meta?.per_page ?? Math.max(displayedCount, 1);

  const from =
    meta?.from ?? (total === 0 || displayedCount === 0 ? 0 : (currentPage - 1) * effectivePerPage + 1);
  const to =
    meta?.to ?? (total === 0 || displayedCount === 0 ? 0 : from + displayedCount - 1);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-soft-card ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <p>
          {total === 0 ? (
            <>
              Menampilkan <span className="font-semibold text-slate-800">0</span> {itemLabel}
            </>
          ) : (
            <>
              Menampilkan <span className="font-semibold text-slate-800">{from}</span>–
              <span className="font-semibold text-slate-800">{to}</span> dari{' '}
              <span className="font-semibold text-slate-800">{total.toLocaleString('id-ID')}</span>{' '}
              {itemLabel}
            </>
          )}
        </p>

        {onPerPageChange && (
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600">Tampilkan:</span>
            <select
              value={effectivePerPage}
              onChange={(e) => onPerPageChange(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded-xl text-slate-800 shadow-xs focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
              aria-label="Pilih jumlah data yang ditampilkan"
            >
              {perPageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} data
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {onPageChange && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="text-xs flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-slate-700 px-2">
            Halaman {currentPage} / {lastPage}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={currentPage >= lastPage}
            onClick={() => onPageChange(Math.min(lastPage, currentPage + 1))}
            className="text-xs flex items-center gap-1 cursor-pointer"
          >
            Berikutnya
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
};
