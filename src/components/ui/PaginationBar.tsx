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
  className?: string;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  meta,
  displayedCount,
  itemLabel = 'data',
  onPageChange,
  className = '',
}) => {
  const total = meta?.total ?? displayedCount;
  const currentPage = meta?.current_page ?? 1;
  const lastPage = meta?.last_page ?? 1;
  const perPage = meta?.per_page ?? Math.max(displayedCount, 1);

  const from =
    meta?.from ?? (total === 0 || displayedCount === 0 ? 0 : (currentPage - 1) * perPage + 1);
  const to =
    meta?.to ?? (total === 0 || displayedCount === 0 ? 0 : from + displayedCount - 1);

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-soft-card ${className}`}
    >
      <p className="text-xs text-slate-500">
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

      {lastPage > 1 && onPageChange && (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="text-xs flex items-center gap-1"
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
            className="text-xs flex items-center gap-1"
          >
            Berikutnya
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
};
