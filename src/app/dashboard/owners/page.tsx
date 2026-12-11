'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, CheckCircle2, AlertCircle, X, UserCheck, Users, Upload } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { OwnerTable } from '@/components/admin/OwnerTable';
import { OwnerFormModal, OwnerFormValues } from '@/components/admin/OwnerFormModal';
import { ImportDataModal } from '@/components/admin/ImportDataModal';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { Owner } from '@/lib/types';

export default function OwnersManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);
  const [deletingOwner, setDeletingOwner] = useState<Owner | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: ownersData, isLoading } = useQuery<{ data: Owner[]; meta?: PaginationMeta }>({
    queryKey: ['owners', searchTerm, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (searchTerm) params.append('search', searchTerm);
      return apiRequest<{ data: Owner[]; meta?: PaginationMeta }>(`admin/owners?${params.toString()}`);
    },
  });

  const owners = ownersData?.data || [];
  const totalOwners = ownersData?.meta?.total ?? owners.length;
  const activeOwnersOnPage = owners.filter((o) => o.is_active).length;

  const createMutation = useMutation({
    mutationFn: (data: OwnerFormValues) =>
      apiRequest('admin/owners', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setIsModalOpen(false);
      setSuccessMessage('Data pemilik berhasil ditambahkan.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menambahkan pemilik.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: OwnerFormValues) =>
      apiRequest(`admin/owners/${editingOwner?.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      setIsModalOpen(false);
      setEditingOwner(null);
      setSuccessMessage('Data pemilik berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui pemilik.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/owners/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setSuccessMessage(`Pemilik "${deletingOwner?.name || ''}" berhasil dihapus.`);
      setDeletingOwner(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus pemilik. Pastikan tidak ada kamar yang masih terhubung.'
      );
    },
  });

  const openCreateModal = () => {
    setEditingOwner(null);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (owner: Owner) => {
    setEditingOwner(owner);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (values: OwnerFormValues) => {
    setErrorMessage(null);
    if (editingOwner) {
      await updateMutation.mutateAsync(values);
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="p-1 hover:bg-emerald-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-rose-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-teal-700" />
            <h2 className="text-xl font-bold text-slate-900">Master Pemilik Kamar</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola data pemilik kamar untuk pemetaan unit dan pelaporan keuangan per pemilik
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setIsImportOpen(true)} className="cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Excel
          </Button>
          <Button onClick={openCreateModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer">
            <Plus className="w-4 h-4" />
            Tambah Pemilik Baru
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 shadow-soft-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Jumlah Pemilik</span>
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalOwners.toLocaleString('id-ID')}</p>
          <p className="text-[11px] text-slate-400">Seluruh pemilik kamar terdaftar</p>
        </div>

        <div className="p-4 rounded-2xl border bg-white border-slate-200/90 shadow-soft-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Pemilik Aktif (Halaman Ini)</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{activeOwnersOnPage.toLocaleString('id-ID')}</p>
          <p className="text-[11px] text-slate-400">Dari {owners.length} pemilik yang tampil</p>
        </div>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama pemilik, nomor HP, email, atau nama bank..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
          />
        </div>
      </Card>

      <OwnerTable
        owners={owners}
        isLoading={isLoading}
        onEditOwner={openEditModal}
        onDeleteOwner={(owner) => {
          setDeleteError(null);
          setDeletingOwner(owner);
        }}
      />

      <PaginationBar
        meta={ownersData?.meta}
        displayedCount={owners.length}
        itemLabel="pemilik"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      <OwnerFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingOwner={editingOwner}
        onSubmit={handleFormSubmit}
        errorMessage={errorMessage}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingOwner)}
        onClose={() => {
          setDeletingOwner(null);
          setDeleteError(null);
        }}
        title="Hapus Data Pemilik"
        description="Apakah Anda yakin ingin menghapus data pemilik berikut?"
        itemName={deletingOwner?.name}
        warningNote={
          (deletingOwner?.total_rooms ?? 0) > 0
            ? `Pemilik ini masih memiliki ${deletingOwner?.total_rooms} unit kamar terdaftar. Lepas kepemilikan kamar terlebih dahulu sebelum menghapus.`
            : undefined
        }
        onConfirm={() => deletingOwner && deleteMutation.mutate(deletingOwner.id)}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />

      <ImportDataModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        type="owners"
        title="Import Data Pemilik"
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['owners'] })}
      />
    </div>
  );
}

