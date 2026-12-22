'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  Wallet,
  Building,
  ArrowUpRight,
} from 'lucide-react';
import { apiRequest, formatRupiah } from '@/lib/api';
import { Payment, PaymentSummary } from '@/lib/types';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';

interface TenantPaymentsResponse {
  data: Payment[];
  meta?: PaginationMeta;
  summary?: PaymentSummary;
}

const SOURCE_LABELS: Record<string, string> = {
  manual_admin: 'Konfirmasi Admin / Tunai',
  whatsapp: 'Transfer via WhatsApp',
  web: 'Portal Penghuni',
};

export default function TenantPaymentsHistoryPage() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(15);

  const { data: paymentsData, isLoading } = useQuery<TenantPaymentsResponse>({
    queryKey: ['tenant-payments', statusFilter, searchTerm, page, perPage],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      });
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      return apiRequest<TenantPaymentsResponse>(`/tenant/payments?${params.toString()}`);
    },
  });

  const payments = paymentsData?.data || [];
  const summary: PaymentSummary = paymentsData?.summary ?? {
    total_count: payments.length,
    success_count: 0,
    success_amount: 0,
    pending_count: 0,
    pending_amount: 0,
    failed_count: 0,
    failed_amount: 0,
  };

  const formatDateTime = (iso?: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filterTabs = [
    { id: 'all', label: 'Semua Pembayaran' },
    { id: 'success', label: 'Berhasil / Lunas' },
    { id: 'pending', label: 'Menunggu Verifikasi' },
    { id: 'failed', label: 'Ditolak / Gagal' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Riwayat Pembayaran Saya
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Catatan seluruh pembayaran sewa yang pernah Anda lakukan atau diverifikasi oleh pengelola.
          </p>
        </div>
        <Link
          href="/portal/invoices"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition self-start sm:self-auto"
        >
          <span>Lihat Tagihan Aktif</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-soft-card flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-emerald-800 block">Total Sudah Dibayar</span>
            <p className="text-xl font-black text-emerald-800 mt-0.5">
              {formatRupiah(summary.success_amount)}
            </p>
            <p className="text-[11px] text-emerald-700 mt-0.5">
              {summary.success_count} transaksi berhasil
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 shadow-soft-card flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-amber-800 block">Menunggu Verifikasi</span>
            <p className="text-xl font-black text-amber-900 mt-0.5">
              {summary.pending_count} transaksi
            </p>
            <p className="text-[11px] text-amber-700 mt-0.5">
              Senilai {formatRupiah(summary.pending_amount)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-soft-card flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 block">Ditolak / Gagal</span>
            <p className="text-xl font-black text-slate-900 mt-0.5">
              {summary.failed_count} transaksi
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Total riwayat: {summary.total_count}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-soft-card flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari no. tagihan, periode, atau catatan..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50/70 focus:outline-none focus:border-indigo-600 focus:bg-white transition"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-soft-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Memuat riwayat pembayaran...</div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <CreditCard className="w-10 h-10 mx-auto text-slate-300 mb-3" />
            <h3 className="font-bold text-slate-800 text-base">Belum Ada Riwayat Pembayaran</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Belum ada pembayaran yang tercatat atau sesuai filter pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Waktu Pembayaran</th>
                  <th className="py-3.5 px-5">No. Tagihan &amp; Kamar</th>
                  <th className="py-3.5 px-5">Metode &amp; Saluran</th>
                  <th className="py-3.5 px-5">Nominal</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => {
                  const timestamp = p.verified_at || p.created_at;
                  const room = p.invoice?.tenancy?.room;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-5 whitespace-nowrap font-semibold text-slate-800">
                        {formatDateTime(timestamp)}
                      </td>

                      <td className="py-4 px-5">
                        {p.invoice?.id ? (
                          <Link
                            href={`/portal/invoices/${p.invoice.id}`}
                            className="font-mono font-bold text-indigo-700 hover:underline block"
                          >
                            {p.invoice.invoice_number}
                          </Link>
                        ) : (
                          <span className="font-mono font-bold text-slate-900 block">-</span>
                        )}
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Building className="w-3 h-3 shrink-0" />
                          <span>
                            {room?.room_number ? `Kamar ${room.room_number}` : '-'}
                            {room?.property?.name ? ` • ${room.property.name}` : ''}
                            {p.invoice?.period ? ` • Periode ${p.invoice.period}` : ''}
                          </span>
                        </span>
                      </td>

                      <td className="py-4 px-5">
                        <p className="font-semibold text-slate-800">
                          {p.method === 'gateway'
                            ? `Gateway (${(p.gateway_provider || 'Online').toUpperCase()})`
                            : 'Transfer Bank / Tunai'}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {SOURCE_LABELS[p.source || 'web'] || 'Portal Penghuni'}
                        </p>
                      </td>

                      <td className="py-4 px-5 font-black text-slate-900 text-sm whitespace-nowrap">
                        {formatRupiah(p.amount)}
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        {p.status === 'success' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Berhasil / Lunas</span>
                          </span>
                        )}
                        {p.status === 'pending' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                            <Clock className="w-3 h-3" />
                            <span>Menunggu Verifikasi</span>
                          </span>
                        )}
                        {p.status === 'failed' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                            <XCircle className="w-3 h-3" />
                            <span>Ditolak / Gagal</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-slate-500 max-w-xs">
                        {p.reject_reason ? (
                          <span className="text-rose-700 font-medium">{p.reject_reason}</span>
                        ) : p.notes ? (
                          <span>{p.notes}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                        {p.verified_by && (
                          <span className="block text-[10px] text-slate-400 mt-0.5">
                            Diverifikasi: {p.verified_by.name}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isLoading && (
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
      )}
    </div>
  );
}
