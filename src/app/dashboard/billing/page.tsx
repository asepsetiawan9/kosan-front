'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BillingStatCards } from '@/components/admin/BillingStatCards';
import { BillingDueTimeline } from '@/components/admin/BillingDueTimeline';
import { BillingTargetList } from '@/components/admin/BillingTargetList';
import { BillingPreviewModal } from '@/components/admin/BillingPreviewModal';
import { BillingBulkModal } from '@/components/admin/BillingBulkModal';
import { BillingTarget, BillingTemplate } from '@/lib/types';
import { apiRequest } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { PaginationBar } from '@/components/ui/PaginationBar';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  History,
  RefreshCw,
  Smartphone,
  X,
} from 'lucide-react';

interface BillingSummaryData {
  jatuh_tempo_hari_ini: number;
  mendekati: number;
  tunggakan: number;
  lunas_bulan_ini: number;
  total_target: number;
}

const VALID_BILLING_FILTERS = new Set([
  'all',
  'jatuh_tempo_hari_ini',
  'mendekati',
  'tunggakan',
  'lunas',
]);

function BillingCenterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const rawStatus = searchParams.get('status') || 'all';
  const activeFilter = VALID_BILLING_FILTERS.has(rawStatus) ? rawStatus : 'all';

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);

  // Modals state
  const [previewTarget, setPreviewTarget] = useState<BillingTarget | null>(null);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false);
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [markingInvoiceId, setMarkingInvoiceId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const summaryQuery = useQuery<{ data: BillingSummaryData }>({
    queryKey: ['billing-summary'],
    queryFn: () => apiRequest<{ data: BillingSummaryData }>('admin/billing/summary'),
  });

  const targetsQuery = useQuery<{ data: BillingTarget[] }>({
    queryKey: ['billing-targets', activeFilter, searchQuery],
    queryFn: () =>
      apiRequest<{ data: BillingTarget[] }>(
        `admin/billing/targets?status=${activeFilter === 'all' ? '' : activeFilter}&search=${encodeURIComponent(
          searchQuery
        )}`
      ),
  });

  const templatesQuery = useQuery<{ data: BillingTemplate[] }>({
    queryKey: ['billing-templates'],
    queryFn: () => apiRequest<{ data: BillingTemplate[] }>('admin/billing/templates'),
  });

  const summary = summaryQuery.data?.data ?? {
    jatuh_tempo_hari_ini: 0,
    mendekati: 0,
    tunggakan: 0,
    lunas_bulan_ini: 0,
    total_target: 0,
  };
  const targets = targetsQuery.data?.data ?? [];
  const templates = templatesQuery.data?.data ?? [];
  const isLoading = summaryQuery.isLoading || targetsQuery.isLoading;

  const refreshBillingData = () => {
    queryClient.invalidateQueries({ queryKey: ['billing-summary'] });
    queryClient.invalidateQueries({ queryKey: ['billing-targets'] });
    queryClient.invalidateQueries({ queryKey: ['billing-targets-urgent'] });
    queryClient.invalidateQueries({ queryKey: ['billing-history'] });
  };

  const handleFilterChange = (nextFilter: string) => {
    setPage(1);
    const nextUrl =
      nextFilter === 'all'
        ? '/dashboard/billing'
        : `/dashboard/billing?status=${encodeURIComponent(nextFilter)}`;
    router.replace(nextUrl, { scroll: false });
  };

  const handleOpenPreview = (target: BillingTarget) => {
    setPreviewTarget(target);
  };

  const handleBulkSend = (selectedIds: string[]) => {
    setBulkSelectedIds(selectedIds);
    setIsBulkModalOpen(true);
  };

  const handleMarkPaid = async (target: BillingTarget) => {
    if (!target.invoice_id || markingInvoiceId) return;
    setMarkingInvoiceId(target.invoice_id);
    setFeedback(null);
    try {
      await apiRequest(`admin/invoices/${target.invoice_id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'lunas' }),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payments'] }),
        queryClient.invalidateQueries({ queryKey: ['payments-pending-count'] }),
        queryClient.invalidateQueries({ queryKey: ['invoices'] }),
        queryClient.invalidateQueries({ queryKey: ['payment-promises'] }),
        queryClient.invalidateQueries({ queryKey: ['tenancy-payments'] }),
        queryClient.invalidateQueries({ queryKey: ['tenancy-detail'] }),
        queryClient.invalidateQueries({ queryKey: ['tenancy-invoices'] }),
        queryClient.invalidateQueries({ queryKey: ['unpaid-invoices-for-payment'] }),
      ]);
      refreshBillingData();
      setFeedback({
        type: 'success',
        message: `Tagihan Kamar ${target.room_number} (${target.tenant_name}) ditandai Lunas dan masuk ke Riwayat Pembayaran.`,
      });
      setTimeout(() => setFeedback(null), 4500);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal menandai tagihan lunas.',
      });
    } finally {
      setMarkingInvoiceId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Smartphone className="w-5 h-5" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              Pusat Penagihan
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Kirim pengingat sewa dan bukti tagihan langsung ke WhatsApp penghuni tanpa gateway eksternal
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={refreshBillingData}
            disabled={isLoading || targetsQuery.isFetching}
            className="text-xs h-9"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${
                isLoading || targetsQuery.isFetching ? 'animate-spin' : ''
              }`}
            />
            Perbarui Data
          </Button>

          <Link href="/dashboard/billing/templates">
            <Button size="sm" variant="outline" className="text-xs h-9">
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              Template Pesan
            </Button>
          </Link>

          <Link href="/dashboard/billing/history">
            <Button size="sm" variant="outline" className="text-xs h-9">
              <History className="w-3.5 h-3.5 mr-1.5" />
              Riwayat
            </Button>
          </Link>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-sm font-semibold flex items-center justify-between shadow-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <BillingStatCards
        summary={summary}
        activeFilter={activeFilter}
        onSelectFilter={handleFilterChange}
      />

      {/* Filter Timeline Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <BillingDueTimeline
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          counts={{
            all: summary.total_target,
            jatuh_tempo_hari_ini: summary.jatuh_tempo_hari_ini,
            mendekati: summary.mendekati,
            tunggakan: summary.tunggakan,
            lunas: summary.lunas_bulan_ini,
          }}
        />

        <div className="text-xs text-slate-400 self-end sm:self-center">
          Menampilkan <strong className="text-slate-700">{targets.length}</strong> target penagihan
        </div>
      </div>

      {/* Target Table List */}
      <BillingTargetList
        targets={targets.slice((page - 1) * perPage, page * perPage)}
        isLoading={isLoading}
        onOpenPreview={handleOpenPreview}
        onBulkSend={handleBulkSend}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        onMarkPaid={handleMarkPaid}
        markingInvoiceId={markingInvoiceId}
      />

      {!isLoading && (
        <PaginationBar
          meta={{
            current_page: page,
            last_page: Math.max(1, Math.ceil(targets.length / perPage)),
            per_page: perPage,
            total: targets.length,
          }}
          displayedCount={targets.slice((page - 1) * perPage, page * perPage).length}
          itemLabel="target penagihan"
          onPageChange={setPage}
          perPage={perPage}
          onPerPageChange={(nextPerPage) => {
            setPerPage(nextPerPage);
            setPage(1);
          }}
        />
      )}

      {/* Preview Modal */}
      <BillingPreviewModal
        isOpen={!!previewTarget}
        onClose={() => setPreviewTarget(null)}
        target={previewTarget}
        templates={templates}
        onBillingSent={refreshBillingData}
      />

      {/* Bulk Processing Modal */}
      <BillingBulkModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        selectedTenancyIds={bulkSelectedIds}
        templates={templates}
        onFinished={refreshBillingData}
      />
    </div>
  );
}

export default function BillingCenterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Memuat pusat penagihan...</div>}>
      <BillingCenterContent />
    </Suspense>
  );
}
