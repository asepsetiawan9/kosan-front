'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  UserCheck,
  UserX,
  Filter,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { UserTable } from '@/components/admin/UserTable';
import { UserFormModal, UserFormValues } from '@/components/admin/UserFormModal';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { User, UserSummary } from '@/lib/types';

interface UsersApiResponse {
  data: User[];
  summary: UserSummary;
  meta?: PaginationMeta;
}

export default function UserManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(25);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const queryKey = ['admin-users', searchTerm, roleFilter, statusFilter, page, perPage];

  const { data, isLoading } = useQuery<UsersApiResponse>({
    queryKey,
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (searchTerm) params.append('search', searchTerm);
      if (roleFilter !== 'all') params.append('role', roleFilter);
      if (statusFilter !== 'all') params.append('is_active', statusFilter === 'active' ? '1' : '0');
      return apiRequest<UsersApiResponse>(`admin/users?${params.toString()}`);
    },
  });

  const users = data?.data || [];
  const summary: UserSummary = data?.summary || { total: 0, admins: 0, tenants: 0, inactive: 0 };

  const createMutation = useMutation({
    mutationFn: (values: UserFormValues) =>
      apiRequest('admin/users', {
        method: 'POST',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsModalOpen(false);
      setSuccessMessage('Pengguna baru berhasil ditambahkan.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menambahkan pengguna.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: UserFormValues) =>
      apiRequest(`admin/users/${editingUser?.id}`, {
        method: 'PUT',
        body: JSON.stringify(values),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setIsModalOpen(false);
      setEditingUser(null);
      setSuccessMessage('Data pengguna berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui pengguna.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/users/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setSuccessMessage(`Pengguna "${deletingUser?.name || ''}" berhasil dihapus.`);
      setDeletingUser(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus pengguna.');
    },
  });

  const openCreateModal = () => {
    setEditingUser(null);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (values: UserFormValues) => {
    setErrorMessage(null);
    if (editingUser) {
      await updateMutation.mutateAsync(values);
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Notifikasi */}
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

      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Users className="w-6 h-6 text-teal-700" />
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Manajemen Pengguna (User)
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Kelola hak akses administrator kosan dan akun login portal penyewa hunian secara terpusat.
          </p>
        </div>
        <Button onClick={openCreateModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer">
          <Plus className="w-4 h-4" />
          Tambah Pengguna Baru
        </Button>
      </div>

      {/* Metric Cards Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Akun</p>
            <p className="text-xl font-extrabold text-slate-900">{summary.total}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Administrator</p>
            <p className="text-xl font-extrabold text-purple-900">{summary.admins}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Penyewa</p>
            <p className="text-xl font-extrabold text-emerald-900">{summary.tenants}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
            <UserX className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Nonaktif</p>
            <p className="text-xl font-extrabold text-rose-700">{summary.inactive}</p>
          </div>
        </Card>
      </div>

      {/* Filter & Pencarian Bar */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama pengguna, alamat email, atau nomor HP..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none text-teal-800 font-bold cursor-pointer"
              >
                <option value="all">Semua</option>
                <option value="admin">Admin</option>
                <option value="penyewa">Penyewa</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent focus:outline-none text-teal-800 font-bold cursor-pointer"
              >
                <option value="all">Semua</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Table Data Pengguna */}
      <UserTable
        users={users}
        isLoading={isLoading}
        onEditUser={openEditModal}
        onDeleteUser={(user) => {
          setDeleteError(null);
          setDeletingUser(user);
        }}
      />

      <PaginationBar
        meta={data?.meta}
        displayedCount={users.length}
        itemLabel="pengguna"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      {/* Form Modal (Create / Edit) */}
      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingUser={editingUser}
        onSubmit={handleFormSubmit}
        errorMessage={errorMessage}
      />

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deletingUser)}
        onClose={() => {
          setDeletingUser(null);
          setDeleteError(null);
        }}
        title="Hapus Akun Pengguna"
        description="Apakah Anda yakin ingin menghapus akun pengguna berikut dari sistem?"
        itemName={deletingUser ? `${deletingUser.name} (${deletingUser.email})` : undefined}
        warningNote={
          (deletingUser?.active_tenancies_count ?? 0) > 0
            ? 'Pengguna ini masih tercatat memiliki sewa aktif. Pastikan proses checkout telah selesai terlebih dahulu.'
            : undefined
        }
        onConfirm={() => deletingUser && deleteMutation.mutate(deletingUser.id)}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}

