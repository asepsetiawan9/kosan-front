'use client';

import React from 'react';
import { CreditCard, Building, Clock, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { Payment } from '@/lib/types';
import { formatRupiah } from '@/lib/api';

interface PaymentVerificationTableProps {
  payments: Payment[];
  isLoading: boolean;
  onSelectPayment: (payment: Payment) => void;
}

const SOURCE_LABELS: Record<string, string> = {
  manual_admin: 'Catat Admin',
  whatsapp: 'WhatsApp',
  web: 'Portal Web',
};

export const PaymentVerificationTable: React.FC<PaymentVerificationTableProps> = ({
  payments,
  isLoading,
  onSelectPayment,
}) => {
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

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-soft-card overflow-hidden">
      {isLoading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Memuat riwayat pembayaran...</div>
      ) : payments.length === 0 ? (
        <div className="p-12 text-center">
          <CreditCard className="w-10 h-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-800 text-base">Belum Ada Riwayat Pembayaran</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Belum ada transaksi pembayaran yang sesuai dengan filter atau pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Waktu Transaksi</th>
                <th className="py-3.5 px-5">Invoice &amp; Pintu</th>
                <th className="py-3.5 px-5">Penyewa</th>
                <th className="py-3.5 px-5">Nominal &amp; Metode</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Verifikator &amp; Catatan</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {payments.map((p) => {
                const isManual = p.method === 'manual_transfer';
                const timestamp = p.verified_at || p.created_at;
                const sourceLabel = SOURCE_LABELS[p.source || 'web'] || 'Portal Web';

                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Waktu */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      <p className="font-semibold text-slate-800">{formatDateTime(timestamp)}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        {sourceLabel}
                      </span>
                    </td>

                    {/* Invoice & Room */}
                    <td className="py-4 px-5">
                      <div className="font-mono font-bold text-slate-900">
                        {p.invoice?.invoice_number || '-'}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3 text-teal-600 shrink-0" />
                        <span>
                          {p.invoice?.tenancy?.room?.room_number
                            ? `Pintu ${p.invoice.tenancy.room.room_number}`
                            : 'Kamar -'}
                          {p.invoice?.tenancy?.room?.property?.name
                            ? ` • ${p.invoice.tenancy.room.property.name}`
                            : ''}
                        </span>
                      </div>
                      {p.invoice?.period && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Periode {p.invoice.period}
                        </div>
                      )}
                    </td>

                    {/* Tenant */}
                    <td className="py-4 px-5">
                      <p className="font-bold text-slate-800">
                        {p.invoice?.tenancy?.tenant_name || '-'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {p.invoice?.tenancy?.tenant_phone || '-'}
                      </p>
                    </td>

                    {/* Method & Amount */}
                    <td className="py-4 px-5">
                      <p className="font-black text-slate-900 text-sm">
                        {formatRupiah(p.amount)}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 font-semibold mt-0.5">
                        {isManual
                          ? p.source === 'manual_admin'
                            ? 'Transfer / Tunai'
                            : 'Transfer Bank'
                          : `Gateway (${(p.gateway_provider || 'online').toUpperCase()})`}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      {p.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                          <Clock className="w-3 h-3" />
                          <span>Menunggu Verifikasi</span>
                        </span>
                      )}
                      {p.status === 'success' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Lunas / Berhasil</span>
                        </span>
                      )}
                      {p.status === 'failed' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          <XCircle className="w-3 h-3" />
                          <span>Ditolak / Gagal</span>
                        </span>
                      )}
                    </td>

                    {/* Verifier & Notes */}
                    <td className="py-4 px-5 text-slate-500 max-w-[200px]">
                      {p.verified_by ? (
                        <p className="font-semibold text-[11px] text-slate-700">
                          {p.verified_by.name}
                        </p>
                      ) : (
                        <p className="text-[11px] text-slate-400">
                          {p.status === 'pending' ? 'Belum diverifikasi' : 'Otomatis Sistem'}
                        </p>
                      )}
                      {(p.notes || p.reject_reason) && (
                        <p className="text-[11px] text-slate-400 truncate mt-0.5" title={p.reject_reason || p.notes || ''}>
                          {p.reject_reason || p.notes}
                        </p>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectPayment(p)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          p.status === 'pending'
                            ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-sm'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{p.status === 'pending' ? 'Verifikasi' : 'Detail'}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
