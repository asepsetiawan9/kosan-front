'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, CheckCircle2, AlertCircle, X, Upload } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TenancyTable } from '@/components/admin/TenancyTable';
import { TenancyFormModal, TenancyFormValues } from '@/components/admin/TenancyFormModal';
import { ImportDataModal } from '@/components/admin/ImportDataModal';
import { CheckoutModal, CheckoutFormValues } from '@/components/admin/CheckoutModal';
import { TenantDocumentsDrawer } from '@/components/admin/TenantDocumentsDrawer';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { Tenancy, Room } from '@/lib/types';

export default function TenanciesManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [editingTenancy, setEditingTenancy] = useState<Tenancy | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedTenancy, setSelectedTenancy] = useState<Tenancy | null>(null);
  const [deletingTenancy, setDeletingTenancy] = useState<Tenancy | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [selectedTenantDocs, setSelectedTenantDocs] = useState<{
    isOpen: boolean;
    tenancy: Tenancy | null;
  }>({ isOpen: false, tenancy: null });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch Tenancies
  const { data: tenanciesData, isLoading } = useQuery<{ data: Tenancy[]; meta?: PaginationMeta }>({
    queryKey: ['tenancies', selectedStatus, searchTerm, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedStatus) params.append('status', selectedStatus);
      if (searchTerm) params.append('search', searchTerm);
      return apiRequest<{ data: Tenancy[]; meta?: PaginationMeta }>(`admin/tenancies?${params.toString()}`);
    },
  });

  // Fetch Available (Unoccupied) Rooms
  const { data: roomsData } = useQuery<{ data: Room[] }>({
    queryKey: ['available-rooms'],
    queryFn: () => apiRequest<{ data: Room[] }>('admin/rooms?all=1&status=kosong'),
  });

  const tenancies = tenanciesData?.data || [];
  const availableRooms = roomsData?.data || [];

  // Mutations
  const registerMutation = useMutation({
    mutationFn: (data: TenancyFormValues) => {
      if (data.documentFile) {
        const formData = new FormData();
        formData.append('room_id', data.room_id);
        formData.append('tenant_name', data.tenant_name);
        formData.append('tenant_phone', data.tenant_phone);
        if (data.tenant_email) formData.append('tenant_email', data.tenant_email);
        if (data.tenant_nik) formData.append('tenant_nik', data.tenant_nik);
        if (data.tenant_birth_date) formData.append('tenant_birth_date', data.tenant_birth_date);
        if (data.tenant_address) formData.append('tenant_address', data.tenant_address);
        if (data.tenant_occupation) formData.append('tenant_occupation', data.tenant_occupation);
        if (data.tenant_workplace) formData.append('tenant_workplace', data.tenant_workplace);
        if (data.document_type) formData.append('document_type', data.document_type);
        formData.append('document', data.documentFile);
        formData.append('start_date', data.start_date);
        formData.append('billing_due_day', String(data.billing_due_day));
        formData.append('deposit_amount', String(data.deposit_amount ?? 0));
        formData.append('create_first_invoice', data.create_first_invoice ? '1' : '0');
        return apiRequest('admin/tenancies', {
          method: 'POST',
          body: formData,
        });
      }

      const { documentFile, ...cleanData } = data;
      return apiRequest('admin/tenancies', {
        method: 'POST',
        body: JSON.stringify({
          ...cleanData,
          deposit_amount: cleanData.deposit_amount ?? 0,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenancies'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['available-rooms'] });
      setIsRegisterOpen(false);
      setSuccessMessage('Penyewa berhasil didaftarkan dan kamar telah aktif.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mendaftarkan penyewa.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TenancyFormValues }) => {
      if (data.documentFile) {
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('room_id', data.room_id);
        formData.append('tenant_name', data.tenant_name);
        formData.append('tenant_phone', data.tenant_phone);
        if (data.tenant_email) formData.append('tenant_email', data.tenant_email);
        if (data.tenant_nik) formData.append('tenant_nik', data.tenant_nik);
        if (data.tenant_birth_date) formData.append('tenant_birth_date', data.tenant_birth_date);
        if (data.tenant_address) formData.append('tenant_address', data.tenant_address);
        if (data.tenant_occupation) formData.append('tenant_occupation', data.tenant_occupation);
        if (data.tenant_workplace) formData.append('tenant_workplace', data.tenant_workplace);
        if (data.document_type) formData.append('document_type', data.document_type);
        formData.append('document', data.documentFile);
        formData.append('start_date', data.start_date);
        formData.append('billing_due_day', String(data.billing_due_day));
        formData.append('deposit_amount', String(data.deposit_amount ?? 0));
        return apiRequest(`admin/tenancies/${id}`, {
          method: 'POST',
          body: formData,
        });
      }

      const { documentFile, create_first_invoice, ...cleanData } = data;
      return apiRequest(`admin/tenancies/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...cleanData,
          deposit_amount: cleanData.deposit_amount ?? 0,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenancies'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['available-rooms'] });
      setIsRegisterOpen(false);
      setEditingTenancy(null);
      setSuccessMessage('Data penyewa berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui data penyewa.');
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: (data: CheckoutFormValues) =>
      apiRequest(`admin/tenancies/${selectedTenancy?.id}/checkout`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenancies'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['available-rooms'] });
      setIsCheckoutOpen(false);
      setSelectedTenancy(null);
      setCheckoutError(null);
      setSuccessMessage('Checkout berhasil diproses. Status kamar telah diperbarui.');
    },
    onError: (err: unknown) => {
      setCheckoutError(err instanceof Error ? err.message : 'Gagal melakukan checkout.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/tenancies/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenancies'] });
      setSuccessMessage(`Riwayat sewa ${deletingTenancy?.tenant_name || ''} berhasil dihapus.`);
      setDeletingTenancy(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus riwayat penyewa.');
    },
  });

  const openRegisterModal = () => {
    setEditingTenancy(null);
    setErrorMessage(null);
    setIsRegisterOpen(true);
  };

  const openEditModal = (tenancy: Tenancy) => {
    setEditingTenancy(tenancy);
    setErrorMessage(null);
    setIsRegisterOpen(true);
  };

  const openCheckoutModal = (tenancy: Tenancy) => {
    setSelectedTenancy(tenancy);
    setCheckoutError(null);
    setIsCheckoutOpen(true);
  };

  const onRegister = async (values: TenancyFormValues) => {
    setErrorMessage(null);
    if (editingTenancy) {
      await updateMutation.mutateAsync({ id: editingTenancy.id, data: values });
    } else {
      await registerMutation.mutateAsync(values);
    }
  };

  const onCheckout = async (values: CheckoutFormValues) => {
    setCheckoutError(null);
    await checkoutMutation.mutateAsync(values);
  };

  return (
    <div className="space-y-6">
      {/* Alert Notifications */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-700 hover:text-emerald-900">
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
          <button onClick={() => setErrorMessage(null)} className="text-rose-700 hover:text-rose-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Penyewa & Riwayat Sewa</h2>
          <p className="text-xs text-slate-500 mt-0.5">Registrasi penyewa baru, pantau jatuh tempo bulanan, dan proses checkout</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setIsImportOpen(true)} className="cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Excel
          </Button>
          <Button onClick={openRegisterModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer">
            <Plus className="w-4 h-4" />
            Daftarkan Penyewa Baru
          </Button>
        </div>
      </div>

      {/* Search & Filter */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari no. pintu, nama, HP, atau NIK..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Status Sewa</option>
            <option value="aktif">Sewa Aktif (Menghuni)</option>
            <option value="selesai">Selesai (Sudah Checkout)</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        </div>
      </Card>

      {/* Tenancies Table Component */}
      <TenancyTable
        tenancies={tenancies}
        isLoading={isLoading}
        onCheckout={openCheckoutModal}
        onEditTenancy={openEditModal}
        onViewDocuments={(t) => setSelectedTenantDocs({ isOpen: true, tenancy: t })}
        onDeleteTenancy={(t) => {
          setDeleteError(null);
          setDeletingTenancy(t);
        }}
      />

      <PaginationBar
        meta={tenanciesData?.meta}
        displayedCount={tenancies.length}
        itemLabel="penyewa"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      {/* Modal Registrasi / Edit Penyewa Component */}
      <TenancyFormModal
        isOpen={isRegisterOpen}
        onClose={() => {
          setIsRegisterOpen(false);
          setEditingTenancy(null);
        }}
        availableRooms={availableRooms}
        editingTenancy={editingTenancy}
        onSubmit={onRegister}
        errorMessage={errorMessage}
      />

      {/* Modal Prosedur Checkout Component */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => {
          setIsCheckoutOpen(false);
          setCheckoutError(null);
        }}
        selectedTenancy={selectedTenancy}
        onSubmit={onCheckout}
        errorMessage={checkoutError}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingTenancy)}
        onClose={() => {
          setDeletingTenancy(null);
          setDeleteError(null);
        }}
        title="Hapus Riwayat Sewa"
        description="Apakah Anda yakin ingin menghapus data riwayat sewa penghuni berikut?"
        itemName={
          deletingTenancy
            ? `${deletingTenancy.tenant_name} — Kamar ${deletingTenancy.room?.room_number || '-'}`
            : undefined
        }
        onConfirm={() => deletingTenancy && deleteMutation.mutate(deletingTenancy.id)}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />

      {/* Drawer Berkas Identitas Penghuni */}
      {selectedTenantDocs.isOpen && selectedTenantDocs.tenancy && (
        <TenantDocumentsDrawer
          isOpen={selectedTenantDocs.isOpen}
          onClose={() => setSelectedTenantDocs({ isOpen: false, tenancy: null })}
          userId={selectedTenantDocs.tenancy.user_id || ''}
          tenantName={selectedTenantDocs.tenancy.tenant_name}
          tenantPhone={selectedTenantDocs.tenancy.tenant_phone}
          tenantEmail={selectedTenantDocs.tenancy.tenant_email}
        />
      )}

      <ImportDataModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        type="tenancies"
        title="Import Data Penyewa & Sewa"
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['tenancies'] });
          queryClient.invalidateQueries({ queryKey: ['rooms'] });
          queryClient.invalidateQueries({ queryKey: ['available-rooms'] });
        }}
      />
    </div>
  );
}
