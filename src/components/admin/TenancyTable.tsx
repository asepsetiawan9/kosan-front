'use client';

import React from 'react';
import Link from 'next/link';
import { Users, Phone, FileText, LogOut, ShieldCheck, Trash2, Edit2, Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tenancy } from '@/lib/types';
import { formatRupiah, resolveStreamUrl } from '@/lib/api';

interface TenancyTableProps {
  tenancies: Tenancy[];
  isLoading: boolean;
  onCheckout: (tenancy: Tenancy) => void;
  onEditTenancy?: (tenancy: Tenancy) => void;
  onViewDocuments?: (tenancy: Tenancy) => void;
  onDeleteTenancy?: (tenancy: Tenancy) => void;
}

export const TenancyTable: React.FC<TenancyTableProps> = ({
  tenancies,
  isLoading,
  onCheckout,
  onEditTenancy,
  onViewDocuments,
  onDeleteTenancy,
}) => {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50/95 backdrop-blur-xs sticky top-0 z-10 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4 md:px-6">Kamar</th>
              <th className="py-3.5 px-4">Nama Penyewa & Kontak</th>
              <th className="py-3.5 px-4">Periode Mulai</th>
              <th className="py-3.5 px-4">Uang Deposit</th>
              <th className="py-3.5 px-4">Jatuh Tempo</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 md:px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  Memuat data penyewa...
                </td>
              </tr>
            ) : tenancies.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Belum ada data penyewa terdaftar.
                </td>
              </tr>
            ) : (
              tenancies.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* Kamar */}
                  <td className="py-3.5 px-4 md:px-6">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {t.room?.room_number || 'KM'}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">
                          Kamar {t.room?.room_number}
                        </span>
                        <p className="text-[11px] text-slate-400 capitalize">{t.room?.type}</p>
                      </div>
                    </div>
                  </td>

                  {/* Nama & Kontak */}
                  <td className="py-3.5 px-4">
                    <Link
                      href={`/dashboard/tenancies/${t.id}`}
                      className="font-semibold text-slate-900 hover:text-teal-700 hover:underline block transition-colors"
                      title="Lihat detail & riwayat pembayaran penyewa"
                    >
                      {t.tenant_name}
                    </Link>
                    <span className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {t.tenant_phone}
                    </span>
                    {t.tenant_nik && (
                      <span className="text-[11px] font-mono text-slate-500 block mt-0.5">
                        NIK: {t.tenant_nik}
                      </span>
                    )}
                  </td>

                  {/* Periode */}
                  <td className="py-3.5 px-4">
                    <div className="text-xs text-slate-700 font-medium">{t.start_date}</div>
                    {t.checkout_date && (
                      <div className="text-[11px] text-rose-600 mt-0.5">
                        Checkout: {t.checkout_date}
                      </div>
                    )}
                  </td>

                  {/* Uang Deposit */}
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800">
                      {formatRupiah(t.deposit_amount)}
                    </span>
                    <span className="block text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">
                      Status: {t.deposit_status}
                    </span>
                  </td>

                  {/* Jatuh Tempo */}
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    Tgl {t.billing_due_day} / bln
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <StatusBadge status={t.status} />
                  </td>

                  {/* Aksi */}
                  <td className="py-3.5 px-4 md:px-6 text-right whitespace-nowrap">
                    <Link
                      href={`/dashboard/tenancies/${t.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100 text-xs font-semibold transition-colors mr-2 shadow-xs cursor-pointer"
                      title="Lihat detail & riwayat pembayaran penyewa"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail</span>
                    </Link>

                    {resolveStreamUrl(t.document_url) && (
                      <a
                        href={resolveStreamUrl(t.document_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 text-sky-700 bg-sky-50/60 hover:bg-sky-100 text-xs font-semibold transition-colors mr-2 shadow-xs"
                        title={t.document_original_name || 'Lihat Dokumen Penyewa'}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Dokumen</span>
                      </a>
                    )}

                    {onViewDocuments && t.user_id && (
                      <button
                        type="button"
                        onClick={() => onViewDocuments(t)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-200 text-indigo-700 bg-indigo-50/60 hover:bg-indigo-100 text-xs font-semibold transition-colors mr-2 shadow-xs cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Berkas ID</span>
                      </button>
                    )}

                    <Link
                      href={`/dashboard/tenancies/${t.id}/contract`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-teal-200 text-teal-700 bg-teal-50/60 hover:bg-teal-100 text-xs font-semibold transition-colors mr-2 shadow-xs cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Kontrak</span>
                    </Link>

                    {onEditTenancy && (
                      <button
                        type="button"
                        onClick={() => onEditTenancy(t)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 hover:border-teal-300 hover:text-teal-700 text-xs font-semibold transition-colors mr-2 shadow-xs cursor-pointer"
                        title="Edit Data Penyewa"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}

                    {t.status === 'aktif' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onCheckout(t)}
                        className="border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Checkout
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <span className="text-xs text-slate-400 italic">
                          {t.status === 'dibatalkan' ? 'Dibatalkan' : 'Selesai'}
                        </span>
                        {onDeleteTenancy && (
                          <button
                            type="button"
                            onClick={() => onDeleteTenancy(t)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
                            title="Hapus Riwayat Sewa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
