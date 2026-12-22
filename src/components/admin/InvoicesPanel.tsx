'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { InvoiceTable } from '@/components/admin/InvoiceTable';
import { InvoiceFormModal, InvoiceFormValues } from '@/components/admin/InvoiceFormModal';
import { PaymentPromiseModal, PaymentPromiseFormValues } from '@/components/admin/PaymentPromiseModal';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { Invoice, Property, Tenancy } from '@/lib/types';

export const InvoicesPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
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

  const { data: propertiesData } = useQuery<{ data: Property[] }>({
    queryKey: ['properties', 'all'],
    queryFn: () => apiRequest<{ data: Property[] }>('admin/properties?all=1'),
  });

  const { data: invoicesData, isLoading } = useQuery<{ data: Invoice[]; meta?: PaginationMeta }>({
    queryKey: ['invoices', selectedStatus, selectedPeriod, selectedProperty, searchTerm, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedPeriod) params.append('period', selectedPeriod);
      if (selectedProperty) params.append('property_id', selectedProperty);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      return apiRequest<{ data: Invoice[]; meta?: PaginationMeta }>(`admin/invoices?${params.toString()}`);
    },
  });

  const { data: tenanciesData } = useQuery<{ data: Tenancy[] }>({
    queryKey: ['active-tenancies'],
    queryFn: () => apiRequest<{ data: Tenancy[] }>('admin/tenancies?status=aktif&per_page=200'),
  });

  const properties = propertiesData?.data || [];
  const invoices = invoicesData?.data || [];
  const activeTenancies = tenanciesData?.data || [];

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
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payments-pending-count'] });
      queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
      queryClient.invalidateQueries({ queryKey: ['tenancy-payments'] });
      queryClient.invalidateQueries({ queryKey: ['tenancy-detail'] });
      queryClient.invalidateQueries({ queryKey: ['tenancy-invoices'] });
      queryClient.invalidateQueries({ queryKey: ['unpaid-invoices-for-payment'] });
      queryClient.invalidateQueries({ queryKey: ['billing-summary'] });
      queryClient.invalidateQueries({ queryKey: ['billing-targets-urgent'] });
      setSuccessMessage('Status tagihan & riwayat pembayaran berhasil diperbarui!');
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

  return (
    <div className="space-y-5">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Kelola penagihan sewa, pencarian nomor pintu, jatuh tempo bertingkat (JT 1/2/3), dan catat janji bayar.
        </p>
        <Button onClick={openCreateModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer shrink-0">
          <Plus className="w-4 h-4" />
          Terbitkan Tagihan Manual
        </Button>
      </div>

      <Card className="p-4">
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
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <select
            value={selectedProperty}
            onChange={(e) => {
              setSelectedProperty(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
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
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Status Tagihan</option>
            <option value="belum_bayar">Belum Dibayar</option>
            <option value="sebagian_dibayar">Sebagian Dibayar</option>
            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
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
                type="button"
                onClick={() => {
                  setSelectedPeriod('');
                  setPage(1);
                }}
                className="absolute right-8 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </Card>

      <InvoiceTable
        invoices={invoices}
        isLoading={isLoading}
        onQuickStatus={(invoice, newStatus) => {
          if (!statusMutation.isPending) {
            statusMutation.mutate({ id: invoice.id, status: newStatus });
          }
        }}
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
};
