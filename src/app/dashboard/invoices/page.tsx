'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, CheckCircle2, AlertCircle, X, CalendarClock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { InvoiceTable } from '@/components/admin/InvoiceTable';
import { InvoiceFormModal, InvoiceFormValues } from '@/components/admin/InvoiceFormModal';
import { PaymentPromiseModal, PaymentPromiseFormValues } from '@/components/admin/PaymentPromiseModal';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { Invoice, Tenancy } from '@/lib/types';

export default function InvoicesManagementPage() {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [promiseInvoice, setPromiseInvoice] = useState<Invoice | null>(null);
  const [deletingInvoice, setDeletingInvoice] = useState<Invoice | null>(null);

  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [promiseError, setPromiseError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch Invoices
  const { data: invoicesData, isLoading } = useQuery<{ data: Invoice[]; meta?: PaginationMeta }>({
    queryKey: ['invoices', selectedStatus, selectedPeriod, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedPeriod) params.append('period', selectedPeriod);
      return apiRequest<{ data: Invoice[]; meta?: PaginationMeta }>(`admin/invoices?${params.toString()}`);
    },
  });

  // Fetch Active Tenancies for creation select
  const { data: tenanciesData } = useQuery<{ data: Tenancy[] }>({
    queryKey: ['active-tenancies'],
    queryFn: () => apiRequest<{ data: Tenancy[] }>('admin/tenancies?status=aktif&per_page=200'),
  });

  const invoices = invoicesData?.data || [];
  const activeTenancies = tenanciesData?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (values: InvoiceFormValues) =>
      apiRequest('admin/invoices', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setIsFormOpen(false);
      setSuccessMessage('Tagihan baru berhasil diterbitkan!');
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuat tagihan.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: InvoiceFormValues) =>
      apiRequest(`admin/invoices/${editingInvoice?.id}`, {
        method: 'PUT',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setIsFormOpen(false);
      setEditingInvoice(null);
      setSuccessMessage('Data tagihan berhasil diperbarui!');
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui tagihan.');
    },
  });

  const promiseMutation = useMutation({
    mutationFn: (values: PaymentPromiseFormValues) =>
      apiRequest(`admin/invoices/${promiseInvoice?.id}/payment-promises`, {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
      setPromiseInvoice(null);
      setPromiseError(null);
      setSuccessMessage('Janji bayar penghuni berhasil dicatat!');
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: unknown) => {
      setPromiseError(err instanceof Error ? err.message : 'Gagal mencatat janji bayar.');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`admin/invoices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
      setSuccessMessage('Status tagihan berhasil diubah!');
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengubah status.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/invoices/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setSuccessMessage(`Tagihan ${deletingInvoice?.invoice_number || ''} berhasil dihapus.`);
      setDeletingInvoice(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus tagihan.');
    },
  });

  const openCreateModal = () => {
    setEditingInvoice(null);
    setErrorMessage(null);
    setIsFormOpen(true);
  };

  const openEditModal = (inv: Invoice) => {
    setEditingInvoice(inv);
    setErrorMessage(null);
    setIsFormOpen(true);
  };

  const onSubmit = async (values: InvoiceFormValues) => {
    setErrorMessage(null);
    if (editingInvoice) {
      await updateMutation.mutateAsync(values);
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  const handleQuickStatus = (invoice: Invoice, newStatus: string) => {
    statusMutation.mutate({ id: invoice.id, status: newStatus });
  };

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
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
          <button onClick={() => setErrorMessage(null)} className="text-rose-700 hover:text-rose-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Tagihan & Keuangan</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola penagihan sewa, jatuh tempo bertingkat (JT 1/2/3), edit rincian, dan janji bayar
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/invoices/promises"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition"
          >
            <CalendarClock className="w-4 h-4" />
            Daftar Janji Bayar
          </Link>
          <Button onClick={openCreateModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer">
            <Plus className="w-4 h-4" />
            Terbitkan Tagihan Manual
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Status Tagihan</option>
            <option value="belum_bayar">Belum Dibayar</option>
            <option value="sebagian_dibayar">Sebagian Dibayar</option>
            <option value="lunas">Lunas</option>
            <option value="terlambat">Terlambat</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>

          <div className="relative">
            <input
              type="month"
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
            />
            {selectedPeriod && (
              <button
                onClick={() => {
                  setSelectedPeriod('');
                  setPage(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Invoice Table Component */}
      <InvoiceTable
        invoices={invoices}
        isLoading={isLoading}
        onQuickStatus={handleQuickStatus}
        onEditInvoice={openEditModal}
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
        meta={invoicesData?.meta}
        displayedCount={invoices.length}
        itemLabel="tagihan"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      {/* Modal Buat / Edit Tagihan Component */}
      <InvoiceFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingInvoice(null);
        }}
        activeTenancies={activeTenancies}
        editingInvoice={editingInvoice}
        onSubmit={onSubmit}
        errorMessage={errorMessage}
      />

      {/* Modal Janji Bayar */}
      <PaymentPromiseModal
        isOpen={Boolean(promiseInvoice)}
        onClose={() => {
          setPromiseInvoice(null);
          setPromiseError(null);
        }}
        invoice={promiseInvoice}
        onSubmit={async (values) => {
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
        description="Apakah Anda yakin ingin menghapus tagihan berikut?"
        itemName={
          deletingInvoice
            ? `${deletingInvoice.invoice_number} — ${deletingInvoice.tenancy?.tenant_name || 'Penyewa'}`
            : undefined
        }
        onConfirm={() => deletingInvoice && deleteMutation.mutate(deletingInvoice.id)}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
