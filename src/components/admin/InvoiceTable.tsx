'use client';

import React from 'react';
import { Receipt, Check, Trash2, Edit, CalendarClock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Invoice } from '@/lib/types';
import { formatRupiah } from '@/lib/api';

interface InvoiceTableProps {
  invoices: Invoice[];
  isLoading: boolean;
  onQuickStatus: (invoice: Invoice, newStatus: string) => void;
  onEditInvoice?: (invoice: Invoice) => void;
  onOpenPromise?: (invoice: Invoice) => void;
  onDeleteInvoice?: (invoice: Invoice) => void;
}

export const InvoiceTable: React.FC<InvoiceTableProps> = ({
  invoices,
  isLoading,
  onQuickStatus,
  onEditInvoice,
  onOpenPromise,
  onDeleteInvoice,
}) => {
  const renderDueStageBadge = (stage?: Invoice['due_stage']) => {
    if (!stage || stage === 'lunas' || stage === 'sebelum_jt') return null;

    const styles: Record<string, string> = {
      jt_1: 'bg-amber-50 text-amber-700 border-amber-200',
      jt_2: 'bg-orange-50 text-orange-700 border-orange-200',
      jt_3: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    const labels: Record<string, string> = {
      jt_1: 'Lewat JT 1',
      jt_2: 'Lewat JT 2',
      jt_3: 'Lewat JT 3',
    };

    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${styles[stage]}`}
      >
        {labels[stage]}
      </span>
    );
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4 md:px-6">No. Tagihan</th>
              <th className="py-3.5 px-4">Penyewa & Kamar</th>
              <th className="py-3.5 px-4">Periode</th>
              <th className="py-3.5 px-4">Total Biaya</th>
              <th className="py-3.5 px-4">Jatuh Tempo (JT 1/2/3)</th>
              <th className="py-3.5 px-4">Status & Janji Bayar</th>
              <th className="py-3.5 px-4 md:px-6 text-right">Menu Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  Memuat data tagihan...
                </td>
              </tr>
            ) : invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400">
                  <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Belum ada data tagihan.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* No Tagihan */}
                  <td className="py-3.5 px-4 md:px-6">
                    <span className="font-mono font-bold text-slate-900 text-xs block">
                      {inv.invoice_number}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {inv.items?.length || 0} rincian biaya
                    </span>
                  </td>

                  {/* Penyewa & Kamar */}
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900 block">
                      {inv.tenancy?.tenant_name || 'Penyewa'}
                    </span>
                    <span className="text-xs text-teal-700 font-medium block">
                      Pintu / Kamar {inv.tenancy?.room?.room_number || '-'}
                    </span>
                    {inv.tenancy?.room?.property?.name && (
                      <span className="text-[11px] text-slate-400 block">
                        {inv.tenancy.room.property.name}
                      </span>
                    )}
                  </td>

                  {/* Periode */}
                  <td className="py-3.5 px-4 font-semibold text-slate-700">
                    {inv.period}
                  </td>

                  {/* Total */}
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {formatRupiah(inv.total_amount)}
                  </td>

                  {/* Jatuh Tempo Bertingkat */}
                  <td className="py-3.5 px-4">
                    <div className="space-y-0.5 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-500 w-8">JT 1:</span>
                        <span className="font-semibold text-slate-800">
                          {inv.due_date_1 || inv.due_date}
                        </span>
                      </div>
                      {inv.due_date_2 && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-amber-600 w-8">JT 2:</span>
                          <span className="text-slate-600">{inv.due_date_2}</span>
                        </div>
                      )}
                      {inv.due_date_3 && (
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-rose-600 w-8">JT 3:</span>
                          <span className="text-slate-600">{inv.due_date_3}</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Status & Janji Bayar */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <StatusBadge status={inv.status} />
                        {renderDueStageBadge(inv.due_stage)}
                      </div>
                      {inv.active_promise && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                          title={inv.active_promise.notes || 'Janji Bayar Aktif'}
                        >
                          <CalendarClock className="w-3 h-3" />
                          Janji: {inv.active_promise.promised_date}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Menu Aksi */}
                  <td className="py-3.5 px-4 md:px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {inv.status !== 'lunas' && (
                        <>
                          {onEditInvoice && (
                            <button
                              type="button"
                              onClick={() => onEditInvoice(inv)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 transition cursor-pointer"
                              title="Edit Tagihan"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {onOpenPromise && (
                            <button
                              type="button"
                              onClick={() => onOpenPromise(inv)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition cursor-pointer"
                              title="Catat Janji Bayar"
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                              Janji Bayar
                            </button>
                          )}

                          <button
                            onClick={() => onQuickStatus(inv, 'lunas')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                            title="Tandai Lunas"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Lunas
                          </button>
                        </>
                      )}

                      {inv.status === 'lunas' && (
                        <button
                          onClick={() => onQuickStatus(inv, 'belum_bayar')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                          title="Reset Belum Bayar"
                        >
                          Reset
                        </button>
                      )}

                      {onDeleteInvoice && inv.status !== 'lunas' && Number(inv.paid_amount) === 0 && (
                        <button
                          type="button"
                          onClick={() => onDeleteInvoice(inv)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
                          title="Hapus Tagihan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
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
