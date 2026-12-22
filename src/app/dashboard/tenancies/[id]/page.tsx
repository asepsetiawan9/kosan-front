'use client';

import React, { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { TenancyProfileCard } from '@/components/admin/TenancyProfileCard';
import { PaymentVerificationTable } from '@/components/admin/PaymentVerificationTable';
import { PaymentReceiptModal } from '@/components/admin/PaymentReceiptModal';
import { RecordPaymentModal } from '@/components/admin/RecordPaymentModal';
import { InvoiceTable } from '@/components/admin/InvoiceTable';
import { InvoiceFormModal, InvoiceFormValues } from '@/components/admin/InvoiceFormModal';
import { PaymentPromiseModal, PaymentPromiseFormValues } from '@/components/admin/PaymentPromiseModal';
import { TenantDocumentsDrawer } from '@/components/admin/TenantDocumentsDrawer';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { apiRequest, formatRupiah } from '@/lib/api';
import { Invoice, Payment, PaymentSummary, Tenancy } from '@/lib/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

interface PaymentsApiResponse {
  data: Payment[];
  meta?: PaginationMeta;
  summary?: PaymentSummary;
}

interface InvoicesApiResponse {
  data: Invoice[];
  meta?: PaginationMeta;
}

export default function TenancyDetailPage({ params }: PageProps) {
  const { id: tenancyId } = use(params);
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'payments' | 'invoices'>('payments');
  const [paymentStatus, setPaymentStatus] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('');
  const [paymentSearch, setPaymentSearch] = useState<string>('');
  const [paymentPage, setPaymentPage] = useState<number>(1);
  const [paymentPerPage, setPaymentPerPage] = useState<number>(15);

  const [invoiceStatus, setInvoiceStatus] = useState<string>('');
  const [invoicePage, setInvoicePage] = useState<number>(1);
  const [invoicePerPage, setInvoicePerPage] = useState<number>(15);

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [promiseInvoice, setPromiseInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);
  const [isDocsOpen, setIsDocsOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invoiceFormError, setInvoiceFormError] = useState<string | null>(null);
  const [promiseError, setPromiseError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    data: tenancyRes,
    isLoading: isLoadingTenancy,
    isError: isTenancyError,
    error: tenancyError,
  } = useQuery<{ data: Tenancy }>({
    queryKey: ['tenancy-detail', tenancyId],
    queryFn: () => apiRequest<{ data: Tenancy }>(`admin/tenancies/${tenancyId}`),
  });

  const { data: paymentsRes, isLoading: isLoadingPayments } = useQuery<PaymentsApiResponse>({
    queryKey: [
      'tenancy-payments',
      tenancyId,
      paymentStatus,
      paymentMethod,
      paymentSearch,
      paymentPage,
      paymentPerPage,
    ],
    queryFn: () => {
      const p = new URLSearchParams();
      p.append('tenancy_id', tenancyId);
      p.append('page', String(paymentPage));
      p.append('per_page', String(paymentPerPage));
      if (paymentStatus) p.append('status', paymentStatus);
      if (paymentMethod) p.append('method', paymentMethod);
      if (paymentSearch.trim()) p.append('search', paymentSearch.trim());
      return apiRequest<PaymentsApiResponse>(`admin/payments?${p.toString()}`);
    },
  });

  const { data: invoicesRes, isLoading: isLoadingInvoices } = useQuery<InvoicesApiResponse>({
    queryKey: ['tenancy-invoices', tenancyId, invoiceStatus, invoicePage, invoicePerPage],
    queryFn: () => {
      const p = new URLSearchParams();
      p.append('tenancy_id', tenancyId);
      p.append('page', String(invoicePage));
      p.append('per_page', String(invoicePerPage));
      if (invoiceStatus) p.append('status', invoiceStatus);
      return apiRequest<InvoicesApiResponse>(`admin/invoices?${p.toString()}`);
    },
  });

  const tenancy = tenancyRes?.data;
  const payments = paymentsRes?.data || [];
  const invoices = invoicesRes?.data || [];
  const paymentSummary: PaymentSummary = paymentsRes?.summary ?? {
    total_count: 0,
    success_count: 0,
    success_amount: 0,
    pending_count: 0,
    pending_amount: 0,
    failed_count: 0,
    failed_amount: 0,
  };

  const invoiceStats = useMemo(() => {
    const allInvoices = tenancy?.invoices || [];
    const active = allInvoices.filter((inv) => inv.status !== 'dibatalkan');
    const totalBilled = active.reduce((acc, inv) => acc + Number(inv.total_amount || 0), 0);
    const totalRemaining = active.reduce(
      (acc, inv) => acc + Math.max(0, Number(inv.total_amount || 0) - Number(inv.paid_amount || 0)),
      0
    );
    const unpaidCount = active.filter((inv) => inv.status !== 'lunas').length;
    return {
      totalCount: allInvoices.length,
      totalBilled,
      totalRemaining,
      unpaidCount,
    };
  }, [tenancy]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['tenancy-detail', tenancyId] });
    queryClient.invalidateQueries({ queryKey: ['tenancy-payments', tenancyId] });
    queryClient.invalidateQueries({ queryKey: ['tenancy-invoices', tenancyId] });
    queryClient.invalidateQueries({ queryKey: ['payments'] });
    queryClient.invalidateQueries({ queryKey: ['payments-pending-count'] });
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
    queryClient.invalidateQueries({ queryKey: ['unpaid-invoices-for-payment'] });
    queryClient.invalidateQueries({ queryKey: ['billing-summary'] });
    queryClient.invalidateQueries({ queryKey: ['billing-targets-urgent'] });
  };

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const createInvoiceMutation = useMutation({
    mutationFn: (values: InvoiceFormValues) =>
      apiRequest('admin/invoices', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      invalidateAll();
      setIsInvoiceModalOpen(false);
      showToast('Tagihan baru berhasil diterbitkan untuk penyewa ini.');
    },
    onError: (err: unknown) => {
      setInvoiceFormError(err instanceof Error ? err.message : 'Gagal membuat tagihan.');
    },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: (values: InvoiceFormValues) =>
      apiRequest(`admin/invoices/${editingInvoice?.id}`, {
        method: 'PUT',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      invalidateAll();
      setIsInvoiceModalOpen(false);
      setEditingInvoice(null);
      showToast('Data tagihan berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setInvoiceFormError(err instanceof Error ? err.message : 'Gagal memperbarui tagihan.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`admin/invoices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      invalidateAll();
      showToast('Status tagihan & riwayat pembayaran berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengubah status tagihan.');
    },
  });

  const promiseMutation = useMutation({
    mutationFn: (values: PaymentPromiseFormValues) =>
      apiRequest(`admin/invoices/${promiseInvoice?.id}/payment-promises`, {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      invalidateAll();
      setPromiseInvoice(null);
      setPromiseError(null);
      showToast('Janji bayar penyewa berhasil dicatat.');
    },
    onError: (err: unknown) => {
      setPromiseError(err instanceof Error ? err.message : 'Gagal mencatat janji bayar.');
    },
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/invoices/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      invalidateAll();
      showToast(`Tagihan ${deletingInvoice?.invoice_number || ''} berhasil dihapus.`);
      setDeletingInvoice(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus tagihan.');
    },
  });

  const handleExport = async (format: 'excel' | 'pdf') => {
    setIsExportOpen(false);
    setIsExporting(true);
    try {
      const p = new URLSearchParams();
      p.append('tenancy_id', tenancyId);
      p.append('format', format);
      if (paymentStatus) p.append('status', paymentStatus);
      if (paymentMethod) p.append('method', paymentMethod);
      if (paymentSearch.trim()) p.append('search', paymentSearch.trim());

      const res = await fetch(`/api/proxy/admin/payments/export?${p.toString()}`);
      if (!res.ok) throw new Error('Gagal mengunduh riwayat pembayaran penyewa.');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = (tenancy?.tenant_name || 'penyewa')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      a.href = url;
      a.download =
        format === 'excel'
          ? `riwayat-pembayaran-${safeName}.xlsx`
          : `riwayat-pembayaran-${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setErrorMessage('Terjadi kesalahan saat mengekspor riwayat pembayaran.');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoadingTenancy) {
    return (
      <div className="max-w-7xl mx-auto p-12 text-center bg-white rounded-3xl border border-slate-200">
        <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500">Memuat detail penyewa &amp; riwayat pembayaran...</p>
      </div>
    );
  }

  if (isTenancyError || !tenancy) {
    return (
      <div className="max-w-3xl mx-auto p-8 bg-white rounded-3xl border border-rose-200 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">Data Penyewa Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500">
          {tenancyError instanceof Error
            ? tenancyError.message
            : 'Data penyewa tidak tersedia atau telah dihapus.'}
        </p>
        <Link
          href="/dashboard/tenancies"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Penyewa</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/tenancies"
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-slate-900 hover:border-slate-300 transition shadow-xs"
            title="Kembali ke Penyewa & Sewa"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <Link href="/dashboard/tenancies" className="hover:text-teal-700">
                Penyewa &amp; Sewa
              </Link>
              <span>/</span>
              <span className="text-slate-600 font-semibold">Detail Penyewa</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Detail &amp; Riwayat Pembayaran Penyewa
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={invalidateAll}
            className="text-xs gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </Button>

          {tenancy.user_id && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDocsOpen(true)}
              className="text-xs gap-1.5 border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Berkas ID</span>
            </Button>
          )}

          <Link
            href={`/dashboard/tenancies/${tenancy.id}/contract`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs font-bold transition shadow-xs"
          >
            <FileText className="w-3.5 h-3.5 text-teal-600" />
            <span>Kontrak Sewa</span>
          </Link>

          <div className="relative inline-block">
            <Button
              type="button"
              variant="outline"
              size="sm"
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

          {tenancy.status === 'aktif' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setEditingInvoice(null);
                setInvoiceFormError(null);
                setIsInvoiceModalOpen(true);
              }}
              className="text-xs gap-1.5 border-teal-200 text-teal-700 hover:bg-teal-50 cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Buat Tagihan</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => setIsRecordModalOpen(true)}
            className="gradient-emerald-glow shadow-emerald-glow text-xs gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catat Pembayaran</span>
          </Button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Biodata & Unit Card */}
      <TenancyProfileCard tenancy={tenancy} />

      {/* 4 Kartu Ringkasan Keuangan Penyewa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Card className="p-4 border-emerald-200/70 bg-emerald-50/40">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Sudah Dibayar
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-lg font-black text-emerald-900 mt-1">
            {formatRupiah(paymentSummary.success_amount)}
          </p>
          <p className="text-[11px] text-emerald-700 mt-0.5">
            {paymentSummary.success_count} transaksi berhasil
          </p>
        </Card>

        <Card className="p-4 border-rose-200/70 bg-rose-50/40">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
              Sisa Tunggakan
            </span>
            <Wallet className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-lg font-black text-rose-900 mt-1">
            {formatRupiah(invoiceStats.totalRemaining)}
          </p>
          <p className="text-[11px] text-rose-700 mt-0.5">
            {invoiceStats.unpaidCount} tagihan belum lunas
          </p>
        </Card>

        <Card className="p-4 border-amber-200/70 bg-amber-50/40">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Menunggu Verifikasi
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-lg font-black text-amber-900 mt-1">
            {formatRupiah(paymentSummary.pending_amount)}
          </p>
          <p className="text-[11px] text-amber-700 mt-0.5">
            {paymentSummary.pending_count} bukti pending
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Tagihan
            </span>
            <Receipt className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-lg font-black text-slate-900 mt-1">
            {formatRupiah(invoiceStats.totalBilled)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {invoiceStats.totalCount} total tagihan sewa
          </p>
        </Card>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'payments'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Riwayat Pembayaran</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'payments' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {paymentSummary.total_count}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'invoices'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Daftar Tagihan</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'invoices' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {invoiceStats.totalCount}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'payments' ? (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari no. tagihan, periode, atau catatan..."
                  value={paymentSearch}
                  onChange={(e) => {
                    setPaymentSearch(e.target.value);
                    setPaymentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
                />
              </div>

              <select
                value={paymentStatus}
                onChange={(e) => {
                  setPaymentStatus(e.target.value);
                  setPaymentPage(1);
                }}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 text-slate-700 font-medium"
              >
                <option value="">Semua Status Transaksi</option>
                <option value="pending">Menunggu Verifikasi</option>
                <option value="success">Lunas / Berhasil</option>
                <option value="failed">Ditolak / Gagal</option>
              </select>

              <select
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setPaymentPage(1);
                }}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 text-slate-700 font-medium"
              >
                <option value="">Semua Metode Pembayaran</option>
                <option value="manual_transfer">Transfer / Tunai Manual</option>
                <option value="gateway">Payment Gateway</option>
              </select>
            </div>
          </Card>

          <PaymentVerificationTable
            payments={payments}
            isLoading={isLoadingPayments}
            onSelectPayment={(p) => setSelectedPayment(p)}
          />

          <PaginationBar
            meta={paymentsRes?.meta}
            displayedCount={payments.length}
            itemLabel="pembayaran"
            perPage={paymentPerPage}
            onPageChange={setPaymentPage}
            onPerPageChange={(n) => {
              setPaymentPerPage(n);
              setPaymentPage(1);
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-medium">
              Filter status tagihan milik {tenancy.tenant_name}:
            </span>
            <select
              value={invoiceStatus}
              onChange={(e) => {
                setInvoiceStatus(e.target.value);
                setInvoicePage(1);
              }}
              className="w-full sm:w-64 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 text-slate-700 font-medium"
            >
              <option value="">Semua Status Tagihan</option>
              <option value="belum_bayar">Belum Bayar</option>
              <option value="sebagian_dibayar">Sebagian Dibayar</option>
              <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
              <option value="lunas">Lunas</option>
              <option value="terlambat">Terlambat</option>
              <option value="dibatalkan">Dibatalkan</option>
            </select>
          </Card>

          <InvoiceTable
            invoices={invoices}
            isLoading={isLoadingInvoices}
            onQuickStatus={(inv, nextStatus) =>
              statusMutation.mutate({ id: inv.id, status: nextStatus })
            }
            onEditInvoice={(inv) => {
              setEditingInvoice(inv);
              setInvoiceFormError(null);
              setIsInvoiceModalOpen(true);
            }}
            onOpenPromise={(inv) => {
              setPromiseError(null);
              setPromiseInvoice(inv);
            }}
            onDeleteInvoice={(inv) => {
              setDeleteError(null);
              setDeletingInvoice(inv);
            }}
          />

          <PaginationBar
            meta={invoicesRes?.meta}
            displayedCount={invoices.length}
            itemLabel="tagihan"
            perPage={invoicePerPage}
            onPageChange={setInvoicePage}
            onPerPageChange={(n) => {
              setInvoicePerPage(n);
              setInvoicePage(1);
            }}
          />
        </div>
      )}

      {/* Modals */}
      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        tenancyId={tenancyId}
        onRecorded={() => {
          invalidateAll();
          showToast('Pembayaran penyewa berhasil dicatat ke riwayat.');
        }}
      />

      <PaymentReceiptModal
        key={selectedPayment?.id ?? 'none'}
        payment={selectedPayment}
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        onVerified={() => {
          invalidateAll();
          showToast('Status pembayaran berhasil diverifikasi.');
        }}
      />

      <InvoiceFormModal
        isOpen={isInvoiceModalOpen}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setEditingInvoice(null);
        }}
        activeTenancies={[tenancy]}
        editingInvoice={editingInvoice}
        defaultTenancyId={tenancyId}
        onSubmit={async (values) => {
          setInvoiceFormError(null);
          if (editingInvoice) {
            await updateInvoiceMutation.mutateAsync(values);
          } else {
            await createInvoiceMutation.mutateAsync(values);
          }
        }}
        errorMessage={invoiceFormError}
      />

      <PaymentPromiseModal
        isOpen={Boolean(promiseInvoice)}
        onClose={() => setPromiseInvoice(null)}
        invoice={promiseInvoice}
        onSubmit={async (values) => {
          setPromiseError(null);
          await promiseMutation.mutateAsync(values);
        }}
        errorMessage={promiseError}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingInvoice)}
        onClose={() => {
          setDeletingInvoice(null);
          setDeleteError(null);
        }}
        title="Hapus Tagihan"
        description="Apakah Anda yakin ingin menghapus tagihan ini?"
        itemName={deletingInvoice?.invoice_number}
        onConfirm={() => {
          if (deletingInvoice) {
            deleteInvoiceMutation.mutate(deletingInvoice.id);
          }
        }}
        isDeleting={deleteInvoiceMutation.isPending}
        errorMessage={deleteError}
      />

      {tenancy.user_id && (
        <TenantDocumentsDrawer
          isOpen={isDocsOpen}
          onClose={() => setIsDocsOpen(false)}
          userId={tenancy.user_id}
          tenantName={tenancy.tenant_name}
          tenantPhone={tenancy.tenant_phone}
          tenantEmail={tenancy.tenant_email}
        />
      )}
    </div>
  );
}
