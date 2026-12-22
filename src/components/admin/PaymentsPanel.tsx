'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  CheckCircle2,
  X,
  Clock,
  CreditCard,
  XCircle,
  Plus,
  Download,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  Wallet,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PaymentVerificationTable } from '@/components/admin/PaymentVerificationTable';
import { PaymentReceiptModal } from '@/components/admin/PaymentReceiptModal';
import { RecordPaymentModal } from '@/components/admin/RecordPaymentModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest, formatRupiah } from '@/lib/api';
import { Payment, PaymentSummary, Property } from '@/lib/types';

const MONTHS = [
  { value: 0, label: 'Semua Bulan' },
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

const YEARS = [
  { value: 0, label: 'Semua Tahun' },
  { value: 2024, label: '2024' },
  { value: 2025, label: '2025' },
  { value: 2026, label: '2026' },
  { value: 2027, label: '2027' },
];

interface PaymentsApiResponse {
  data: Payment[];
  meta?: PaginationMeta;
  summary?: PaymentSummary;
}

export const PaymentsPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<number>(0);
  const [selectedYear, setSelectedYear] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: propertiesData } = useQuery<{ data: Property[] }>({
    queryKey: ['properties', 'all'],
    queryFn: () => apiRequest<{ data: Property[] }>('admin/properties?all=1'),
  });

  const buildFilterParams = (includePagination: boolean) => {
    const params = new URLSearchParams();
    if (includePagination) {
      params.append('page', String(page));
      params.append('per_page', String(perPage));
    }
    if (selectedStatus) params.append('status', selectedStatus);
    if (selectedMethod) params.append('method', selectedMethod);
    if (selectedSource) params.append('source', selectedSource);
    if (selectedProperty) params.append('property_id', selectedProperty);
    if (selectedMonth > 0) params.append('month', String(selectedMonth));
    if (selectedYear > 0) params.append('year', String(selectedYear));
    if (searchTerm.trim()) params.append('search', searchTerm.trim());
    return params;
  };

  const { data: paymentsData, isLoading } = useQuery<PaymentsApiResponse>({
    queryKey: [
      'payments',
      selectedStatus,
      selectedMethod,
      selectedSource,
      selectedProperty,
      selectedMonth,
      selectedYear,
      searchTerm,
      page,
      perPage,
    ],
    queryFn: () => {
      const params = buildFilterParams(true);
      return apiRequest<PaymentsApiResponse>(`admin/payments?${params.toString()}`);
    },
  });

  const properties = propertiesData?.data || [];
  const payments = paymentsData?.data || [];
  const summary: PaymentSummary = paymentsData?.summary ?? {
    total_count: paymentsData?.meta?.total ?? payments.length,
    success_count: 0,
    success_amount: 0,
    pending_count: 0,
    pending_amount: 0,
    failed_count: 0,
    failed_amount: 0,
  };

  const invalidateRelated = () => {
    queryClient.invalidateQueries({ queryKey: ['payments'] });
    queryClient.invalidateQueries({ queryKey: ['payments-pending-count'] });
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
    queryClient.invalidateQueries({ queryKey: ['unpaid-invoices-for-payment'] });
    queryClient.invalidateQueries({ queryKey: ['tenancy-payments'] });
    queryClient.invalidateQueries({ queryKey: ['tenancy-detail'] });
    queryClient.invalidateQueries({ queryKey: ['tenancy-invoices'] });
    queryClient.invalidateQueries({ queryKey: ['billing-summary'] });
    queryClient.invalidateQueries({ queryKey: ['billing-targets-urgent'] });
  };

  const handleVerified = () => {
    invalidateRelated();
    setSuccessMessage('Status pembayaran berhasil diverifikasi & diperbarui.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleRecorded = () => {
    invalidateRelated();
    setSuccessMessage('Pembayaran berhasil dicatat ke riwayat pembayaran.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    setIsExportOpen(false);
    setIsExporting(true);
    try {
      const params = buildFilterParams(false);
      params.append('format', format);
      const res = await fetch(`/api/proxy/admin/payments/export?${params.toString()}`);
      if (!res.ok) throw new Error('Gagal mengunduh riwayat pembayaran.');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'excel' ? 'riwayat-pembayaran.xlsx' : 'riwayat-pembayaran.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Terjadi kesalahan saat mengekspor riwayat pembayaran.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Pantau seluruh riwayat pembayaran sewa (otomatis, transfer, tunai/WA) serta verifikasi bukti transfer masuk.
        </p>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative inline-block">
            <Button
              type="button"
              variant="outline"
              disabled={isExporting}
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="text-xs gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Mengekspor...' : 'Export Riwayat'}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </Button>
            {isExportOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setIsExportOpen(false)} />
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white shadow-xl border border-slate-200 py-1.5 z-30">
                  <button
                    type="button"
                    onClick={() => handleExport('excel')}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Ekspor ke Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-rose-600" />
                    <span>Ekspor ke PDF</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <Button
            type="button"
            onClick={() => setIsRecordModalOpen(true)}
            className="gradient-emerald-glow shadow-emerald-glow cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Catat Pembayaran</span>
          </Button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => {
            setSelectedStatus(selectedStatus === 'success' ? '' : 'success');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === 'success'
              ? 'bg-emerald-50/90 border-emerald-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="min-w-0">
            <span className="text-xs font-semibold text-emerald-800 block">Pembayaran Berhasil</span>
            <p className="text-lg sm:text-xl font-black text-emerald-700 mt-0.5 truncate">
              {formatRupiah(summary.success_amount)}
            </p>
            <p className="text-[11px] text-slate-500">{summary.success_count} transaksi lunas</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedStatus(selectedStatus === 'pending' ? '' : 'pending');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === 'pending'
              ? 'bg-amber-50/90 border-amber-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="min-w-0">
            <span className="text-xs font-semibold text-amber-800 block">Menunggu Verifikasi</span>
            <p className="text-lg sm:text-xl font-black text-amber-900 mt-0.5">
              {summary.pending_count} transaksi
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              Senilai {formatRupiah(summary.pending_amount)}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedStatus(selectedStatus === 'failed' ? '' : 'failed');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === 'failed'
              ? 'bg-rose-50/90 border-rose-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="min-w-0">
            <span className="text-xs font-semibold text-rose-700 block">Ditolak / Gagal</span>
            <p className="text-lg sm:text-xl font-black text-rose-800 mt-0.5">
              {summary.failed_count} transaksi
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {formatRupiah(summary.failed_amount)}
            </p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedStatus('');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === ''
              ? 'bg-teal-50/70 border-teal-200 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-600 block">Total Riwayat</span>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
              {summary.total_count} transaksi
            </p>
            <p className="text-[11px] text-slate-500">Semua status pembayaran</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari no. pintu, penyewa, no. tagihan..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <select
            value={selectedProperty}
            onChange={(e) => {
              setSelectedProperty(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Kosan / Properti</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Status Pembayaran</option>
            <option value="success">Lunas / Berhasil</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="failed">Ditolak / Gagal</option>
          </select>

          <select
            value={selectedSource}
            onChange={(e) => {
              setSelectedSource(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Sumber Pembayaran</option>
            <option value="manual_admin">Catat Admin / Tunai</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="web">Portal Web</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          <select
            value={selectedMethod}
            onChange={(e) => {
              setSelectedMethod(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Metode Pembayaran</option>
            <option value="manual_transfer">Transfer Bank / Tunai</option>
            <option value="gateway">Payment Gateway Otomatis</option>
          </select>

          <select
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(Number(e.target.value));
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(Number(e.target.value));
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            {YEARS.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <PaymentVerificationTable
        payments={payments}
        isLoading={isLoading}
        onSelectPayment={(payment) => setSelectedPayment(payment)}
      />

      <PaginationBar
        meta={paymentsData?.meta}
        displayedCount={payments.length}
        itemLabel="pembayaran"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      <PaymentReceiptModal
        key={selectedPayment?.id ?? 'none'}
        payment={selectedPayment}
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        onVerified={handleVerified}
      />

      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        onRecorded={handleRecorded}
      />
    </div>
  );
};
