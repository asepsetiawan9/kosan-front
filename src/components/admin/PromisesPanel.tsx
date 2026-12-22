'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CalendarClock,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Check,
  XCircle,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ConfirmDeleteModal } from '@/components/admin/ConfirmDeleteModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest, formatRupiah } from '@/lib/api';
import { PaymentPromise, Property } from '@/lib/types';

export const PromisesPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);
  const [deletingPromise, setDeletingPromise] = useState<PaymentPromise | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: propertiesData } = useQuery<{ data: Property[] }>({
    queryKey: ['properties', 'all'],
    queryFn: () => apiRequest<{ data: Property[] }>('admin/properties?all=1'),
  });

  const { data: promisesData, isLoading } = useQuery<{ data: PaymentPromise[]; meta?: PaginationMeta }>({
    queryKey: ['payment-promises', selectedStatus, selectedProperty, searchTerm, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedProperty) params.append('property_id', selectedProperty);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      return apiRequest<{ data: PaymentPromise[]; meta?: PaginationMeta }>(`admin/payment-promises?${params.toString()}`);
    },
  });

  const properties = propertiesData?.data || [];
  const promises = promisesData?.data || [];

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'aktif' | 'ditepati' | 'diingkari' }) =>
      apiRequest(`admin/payment-promises/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setSuccessMessage('Status janji bayar berhasil diperbarui.');
    },
    onError: (err: unknown) => {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui status janji bayar.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`admin/payment-promises/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setDeletingPromise(null);
      setDeleteError(null);
      setSuccessMessage('Data janji bayar berhasil dihapus.');
    },
    onError: (err: unknown) => {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus janji bayar.');
    },
  });

  const renderStatusBadge = (status: PaymentPromise['status']) => {
    if (status === 'ditepati') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Ditepati
        </span>
      );
    }
    if (status === 'diingkari') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
          Diingkari / Lewat Janji
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
        Aktif Menunggu
      </span>
    );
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

      <p className="text-xs text-slate-500">
        Pantau komitmen tanggal pembayaran dari penghuni yang menunggak berdasarkan nomor pintu, nama, atau nomor tagihan.
      </p>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari no. pintu, penghuni, HP, no. tagihan..."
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
            <option value="">Semua Status Janji Bayar</option>
            <option value="aktif">Aktif Menunggu</option>
            <option value="ditepati">Ditepati</option>
            <option value="diingkari">Diingkari / Lewat Janji</option>
          </select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 md:px-6">Penghuni &amp; Kamar</th>
                <th className="py-3.5 px-4">No. Tagihan</th>
                <th className="py-3.5 px-4">Tanggal Janji</th>
                <th className="py-3.5 px-4">Nominal Dijanjikan</th>
                <th className="py-3.5 px-4">Catatan</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 md:px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Memuat data janji bayar...
                  </td>
                </tr>
              ) : promises.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <CalendarClock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    Belum ada data janji bayar yang tercatat.
                  </td>
                </tr>
              ) : (
                promises.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 md:px-6">
                      <span className="font-bold text-slate-900 block">
                        {p.tenancy?.tenant_name || 'Penghuni'}
                      </span>
                      <span className="text-xs text-teal-700 font-medium block">
                        Pintu / Kamar {p.tenancy?.room?.room_number || '-'} • {p.tenancy?.tenant_phone}
                      </span>
                      {p.tenancy?.room?.property?.name && (
                        <span className="text-[11px] text-slate-400 block">
                          {p.tenancy.room.property.name}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-xs text-slate-800 block">
                        {p.invoice?.invoice_number || '-'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Periode {p.invoice?.period || '-'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-indigo-700">{p.promised_date}</td>

                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {formatRupiah(p.promised_amount)}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-500 max-w-xs">
                      {p.notes || <span className="italic text-slate-400">Tanpa catatan</span>}
                    </td>

                    <td className="py-3.5 px-4">{renderStatusBadge(p.status)}</td>

                    <td className="py-3.5 px-4 md:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status === 'aktif' && (
                          <>
                            <button
                              type="button"
                              onClick={() => statusMutation.mutate({ id: p.id, status: 'ditepati' })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                              title="Tandai Ditepati"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Ditepati
                            </button>
                            <button
                              type="button"
                              onClick={() => statusMutation.mutate({ id: p.id, status: 'diingkari' })}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
                              title="Tandai Diingkari"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Diingkari
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeletingPromise(p);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
                          title="Hapus Janji Bayar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <PaginationBar
        meta={promisesData?.meta}
        displayedCount={promises.length}
        itemLabel="janji bayar"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deletingPromise)}
        onClose={() => {
          setDeletingPromise(null);
          setDeleteError(null);
        }}
        title="Hapus Janji Bayar"
        description="Apakah Anda yakin ingin menghapus catatan janji bayar berikut?"
        itemName={
          deletingPromise
            ? `${deletingPromise.tenancy?.tenant_name || 'Penghuni'} — Janji ${deletingPromise.promised_date}`
            : undefined
        }
        onConfirm={() => deletingPromise && deleteMutation.mutate(deletingPromise.id)}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteError}
      />
    </div>
  );
};
