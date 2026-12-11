'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, CheckCircle2, AlertCircle, X, DoorClosed, DoorOpen, Users, Wrench, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RoomTable } from '@/components/admin/RoomTable';
import { RoomFormModal, RoomFormValues } from '@/components/admin/RoomFormModal';
import { DeleteRoomModal } from '@/components/admin/DeleteRoomModal';
import { apiRequest } from '@/lib/api';
import { Room, Facility, Property, Owner } from '@/lib/types';

interface RoomsSummary {
  total: number;
  kosong: number;
  terisi: number;
  maintenance: number;
}

interface RoomsPaginatedResponse {
  data: Room[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
  };
  summary?: RoomsSummary;
}

export default function RoomsManagementPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [selectedOwner, setSelectedOwner] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const perPage = 50;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch Properties
  const { data: propertiesData } = useQuery<{ data: Property[] }>({
    queryKey: ['properties', 'all'],
    queryFn: () => apiRequest<{ data: Property[] }>('admin/properties?all=1'),
  });

  // Fetch Owners
  const { data: ownersData } = useQuery<{ data: Owner[] }>({
    queryKey: ['owners', 'all'],
    queryFn: () => apiRequest<{ data: Owner[] }>('admin/owners?all=1'),
  });

  // Fetch Filtered Rooms + Accurate SQL Summary & Pagination Meta
  const { data: roomsData, isLoading } = useQuery<RoomsPaginatedResponse>({
    queryKey: ['rooms', selectedProperty, selectedOwner, selectedStatus, selectedType, searchTerm, page],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedProperty) params.append('property_id', selectedProperty);
      if (selectedOwner) params.append('owner_id', selectedOwner);
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedType) params.append('type', selectedType);
      if (searchTerm) params.append('search', searchTerm);
      return apiRequest<RoomsPaginatedResponse>(`admin/rooms?${params.toString()}`);
    },
  });

  // Fetch Facilities
  const { data: facilitiesData } = useQuery<{ data: Facility[] }>({
    queryKey: ['facilities'],
    queryFn: () => apiRequest<{ data: Facility[] }>('admin/facilities'),
  });

  const properties = propertiesData?.data || [];
  const owners = ownersData?.data || [];
  const rooms = roomsData?.data || [];
  const pagination = roomsData?.meta;
  const facilities = facilitiesData?.data || [];

  const totalCount = roomsData?.summary?.total ?? pagination?.total ?? rooms.length;
  const kosongCount = roomsData?.summary?.kosong ?? rooms.filter((r) => r.status === 'kosong').length;
  const terisiCount = roomsData?.summary?.terisi ?? rooms.filter((r) => r.status === 'terisi').length;
  const maintenanceCount = roomsData?.summary?.maintenance ?? rooms.filter((r) => r.status === 'maintenance').length;

  const buildRoomPayload = (data: RoomFormValues, method?: 'PUT') => {
    if (data.photoFile) {
      const formData = new FormData();
      if (method) {
        formData.append('_method', method);
      }
      if (data.property_id) formData.append('property_id', data.property_id);
      if (data.owner_id) formData.append('owner_id', data.owner_id);
      formData.append('room_number', data.room_number);
      formData.append('name', data.name);
      formData.append('type', data.type);
      formData.append('base_price', String(data.base_price));
      if (data.description) formData.append('description', data.description);
      if (data.status) formData.append('status', data.status);
      if (data.facility_ids && data.facility_ids.length > 0) {
        data.facility_ids.forEach((id) => formData.append('facility_ids[]', id));
      }
      formData.append('photo', data.photoFile);
      formData.append('image', data.photoFile);
      return formData;
    }

    const { photoFile, ...cleanData } = data;
    return JSON.stringify({
      ...cleanData,
      property_id: cleanData.property_id || null,
      owner_id: cleanData.owner_id || null,
    });
  };

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: RoomFormValues) => {
      const payload = buildRoomPayload(data);
      return apiRequest('admin/rooms', {
        method: 'POST',
        body: payload,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setIsModalOpen(false);
      setSuccessMessage('Kamar berhasil dibuat.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal membuat kamar.');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: RoomFormValues) => {
      if (data.photoFile) {
        const payload = buildRoomPayload(data, 'PUT');
        return apiRequest(`admin/rooms/${editingRoom?.id}`, {
          method: 'POST',
          body: payload,
        });
      }
      const { photoFile, ...cleanData } = data;
      return apiRequest(`admin/rooms/${editingRoom?.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...cleanData,
          property_id: cleanData.property_id || null,
          owner_id: cleanData.owner_id || null,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setIsModalOpen(false);
      setEditingRoom(null);
      setSuccessMessage('Data kamar berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui kamar.');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'kosong' | 'maintenance' }) =>
      apiRequest(`admin/rooms/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      setSuccessMessage(
        `Status kamar berhasil diubah menjadi ${variables.status === 'kosong' ? 'Kosong' : 'Maintenance'}.`
      );
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengubah status kamar.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/rooms/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      queryClient.invalidateQueries({ queryKey: ['owners'] });
      setSuccessMessage(`Kamar ${deletingRoom?.room_number || ''} berhasil dihapus.`);
      setDeletingRoom(null);
      setDeleteError(null);
    },
    onError: (err: unknown) => {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus kamar. Kamar mungkin sedang memiliki penyewa aktif.'
      );
    },
  });

  const openCreateModal = () => {
    setEditingRoom(null);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleDelete = (room: Room) => {
    setDeleteError(null);
    setDeletingRoom(room);
  };

  const handleConfirmDelete = async () => {
    if (!deletingRoom) return;
    deleteMutation.mutate(deletingRoom.id);
  };

  const handleFormSubmit = async (values: RoomFormValues) => {
    setErrorMessage(null);
    if (editingRoom) {
      await updateMutation.mutateAsync(values);
    } else {
      await createMutation.mutateAsync(values);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notifikasi */}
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

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manajemen Kamar</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola status ketersediaan unit (Terisi / Kosong), pemilik kamar, fasilitas, dan tarif bulanan
          </p>
        </div>
        <Button onClick={openCreateModal} className="gradient-emerald-glow shadow-emerald-glow cursor-pointer">
          <Plus className="w-4 h-4" />
          Tambah Kamar Baru
        </Button>
      </div>

      {/* Ringkasan Status Kamar (Terisi / Kosong / Maintenance) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setSelectedStatus('')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            selectedStatus === ''
              ? 'bg-teal-50/70 border-teal-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Kamar</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <DoorClosed className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalCount}</p>
          <p className="text-[11px] text-slate-400">Seluruh unit terdaftar</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'kosong' ? '' : 'kosong')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            selectedStatus === 'kosong'
              ? 'bg-emerald-50/80 border-emerald-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-700">Kamar Kosong</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <DoorOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{kosongCount}</p>
          <p className="text-[11px] text-slate-400">Siap disewakan</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'terisi' ? '' : 'terisi')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            selectedStatus === 'terisi'
              ? 'bg-sky-50/80 border-sky-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-sky-700">Kamar Terisi</span>
            <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-sky-700 mt-1">{terisiCount}</p>
          <p className="text-[11px] text-slate-400">Sedang dihuni aktif</p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStatus(selectedStatus === 'maintenance' ? '' : 'maintenance')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            selectedStatus === 'maintenance'
              ? 'bg-amber-50/80 border-amber-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-700">Maintenance</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-700 mt-1">{maintenanceCount}</p>
          <p className="text-[11px] text-slate-400">Dalam perbaikan</p>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nomor atau nama..."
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
            <option value="">Semua Status Kamar</option>
            <option value="kosong">Kosong (Tersedia)</option>
            <option value="terisi">Terisi (Dihuni)</option>
            <option value="maintenance">Maintenance (Perbaikan)</option>
          </select>

          <select
            value={selectedOwner}
            onChange={(e) => {
              setSelectedOwner(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Pemilik Kamar</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>

          <select
            value={selectedProperty}
            onChange={(e) => {
              setSelectedProperty(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Gedung Properti</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.city ? `(${p.city})` : ''}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Tipe Kamar</option>
            <option value="standar">Standar</option>
            <option value="deluxe">Deluxe</option>
            <option value="vip">VIP Eksekutif</option>
            <option value="paviliun">Paviliun Suite</option>
          </select>
        </div>
      </Card>

      {/* Rooms Table Component */}
      <RoomTable
        rooms={rooms}
        isLoading={isLoading}
        onEditRoom={openEditModal}
        onDeleteRoom={handleDelete}
        onToggleStatus={(room, nextStatus) =>
          toggleStatusMutation.mutate({ id: room.id, status: nextStatus })
        }
      />

      {/* Pagination Controls */}
      {pagination && pagination.total > perPage && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-soft-card">
          <p className="text-xs text-slate-500">
            Menampilkan <span className="font-semibold text-slate-800">{pagination.from ?? 0}</span>–
            <span className="font-semibold text-slate-800">{pagination.to ?? 0}</span> dari{' '}
            <span className="font-semibold text-slate-800">{pagination.total}</span> kamar
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pagination.current_page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="text-xs flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Sebelumnya
            </Button>
            <span className="text-xs font-semibold text-slate-700 px-2">
              Halaman {pagination.current_page} / {pagination.last_page}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pagination.current_page >= pagination.last_page}
              onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
              className="text-xs flex items-center gap-1"
            >
              Berikutnya
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Modal Form Tambah / Edit Kamar Component */}
      <RoomFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingRoom={editingRoom}
        facilities={facilities}
        properties={properties}
        owners={owners}
        onSubmit={handleFormSubmit}
        errorMessage={errorMessage}
      />

      {/* Modal Konfirmasi Hapus Kamar Component */}
      <DeleteRoomModal
        isOpen={Boolean(deletingRoom)}
        onClose={() => {
          setDeletingRoom(null);
          setDeleteError(null);
        }}
        room={deletingRoom}
        onConfirmDelete={handleConfirmDelete}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
}
