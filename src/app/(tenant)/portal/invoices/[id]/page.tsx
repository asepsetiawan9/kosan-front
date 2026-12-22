'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Receipt, Calendar, CheckCircle2, AlertTriangle, Building, Phone, CreditCard, Clock, XCircle } from 'lucide-react';
import { apiRequest, formatRupiah, formatWaNumber } from '@/lib/api';
import { Invoice, Payment } from '@/lib/types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { InvoiceLineItemsList } from '@/components/tenant/InvoiceLineItemsList';

export default function TenantInvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { data: invoice, isLoading, isError } = useQuery<Invoice>({
    queryKey: ['tenant-invoice-detail', id],
    queryFn: async () => {
      const res = await apiRequest<{ data: Invoice }>(`/tenant/invoices/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const { data: invoicePayments } = useQuery<Payment[]>({
    queryKey: ['tenant-invoice-payments', id],
    queryFn: async () => {
      const res = await apiRequest<{ data: Payment[] }>(`/tenant/invoices/${id}/payments`);
      return res.data || [];
    },
    enabled: !!id,
  });

  const { data: siteSettings } = useQuery<{ contact_whatsapp?: string }>({
    queryKey: ['public-site-settings'],
    queryFn: async () => {
      const res = await fetch('/api/proxy/public/site-settings');
      const json = await res.json();
      return json?.data || {};
    },
    staleTime: 5 * 60 * 1000,
  });

  const adminWa = formatWaNumber(siteSettings?.contact_whatsapp);

  if (isLoading) {
    return <div className="p-12 text-center text-slate-400 text-sm">Memuat detail tagihan...</div>;
  }

  if (isError || !invoice) {
    return (
      <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center shadow-soft-card max-w-lg mx-auto">
        <AlertTriangle className="w-10 h-10 mx-auto text-rose-500 mb-3" />
        <h3 className="font-bold text-slate-900 text-base">Tagihan Tidak Ditemukan</h3>
        <p className="text-xs text-slate-500 mt-1">
          Data tagihan tidak dapat diakses atau bukan milik akun Anda.
        </p>
        <Link
          href="/portal/invoices"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Tagihan</span>
        </Link>
      </div>
    );
  }

  const isLunas = invoice.status === 'lunas';
  const isCancelled = invoice.status === 'dibatalkan';
  const remaining = Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back Link */}
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Tagihan</span>
      </button>

      {/* Invoice Card Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-soft-card overflow-hidden">
        {/* Header Ribbon */}
        <div className="p-6 md:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">Faktur Pembayaran</span>
              <StatusBadge status={invoice.status} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">{invoice.invoice_number}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Periode Sewa: {invoice.period}</p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-400">Batas Waktu Jatuh Tempo</p>
            <p className="text-sm font-bold text-slate-800 mt-0.5 flex items-center sm:justify-end gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <span>{invoice.due_date}</span>
            </p>
          </div>
        </div>

        {/* Room & Tenancy Context */}
        {invoice.tenancy && (
          <div className="p-6 border-b border-slate-100 bg-indigo-50/30 flex items-center justify-between text-xs">
            <div>
              <p className="text-slate-500 font-medium">Penyewa:</p>
              <p className="font-bold text-slate-900 text-sm">{invoice.tenancy.tenant_name}</p>
            </div>
            {invoice.tenancy.room && (
              <div className="text-right">
                <p className="text-slate-500 font-medium">Unit Properti:</p>
                <p className="font-bold text-slate-900 text-sm">
                  Kamar {invoice.tenancy.room.room_number} ({invoice.tenancy.room.name})
                </p>
              </div>
            )}
          </div>
        )}

        {/* Line Items Table Component */}
        <div className="p-6 md:p-8">
          <InvoiceLineItemsList
            items={invoice.items}
            totalAmount={invoice.total_amount}
            paidAmount={invoice.paid_amount}
            remaining={remaining}
          />
        </div>

        {/* Payment Action Footer (Ready for Phase 4 Gateway) */}
        <div className="p-6 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            {isLunas ? (
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Tagihan ini sudah lunas sepenuhnya. Simpan bukti ini untuk arsip Anda.</span>
              </div>
            ) : isCancelled ? (
              <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
                <XCircle className="w-4 h-4 shrink-0 text-slate-500" />
                <span>Tagihan ini telah dibatalkan oleh pengelola dan tidak memerlukan pembayaran.</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-amber-700 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Silakan lakukan pelunasan sebelum batas tanggal jatuh tempo.</span>
              </div>
            )}
          </div>

          {!isLunas && !isCancelled && adminWa && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`https://wa.me/${adminWa}?text=${encodeURIComponent(
                  `Halo Pengelola Kosan, saya ingin konfirmasi pembayaran sewa untuk tagihan ${invoice.invoice_number} (Periode ${invoice.period}) sebesar ${formatRupiah(remaining)}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-100 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Konfirmasi Bayar via WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Payment History for this Invoice */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-soft-card overflow-hidden">
        <div className="p-5 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900">Riwayat Pembayaran Tagihan Ini</h3>
          </div>
          <Link href="/portal/payments" className="text-xs font-bold text-indigo-600 hover:underline">
            Semua Riwayat
          </Link>
        </div>

        {!invoicePayments || invoicePayments.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Belum ada catatan pembayaran untuk tagihan ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {invoicePayments.map((pay) => (
              <div key={pay.id} className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{formatRupiah(pay.amount)}</span>
                    {pay.status === 'success' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" /> Berhasil
                      </span>
                    )}
                    {pay.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        <Clock className="w-3 h-3" /> Menunggu Verifikasi
                      </span>
                    )}
                    {pay.status === 'failed' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                        <XCircle className="w-3 h-3" /> Ditolak
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {pay.method === 'gateway' ? 'Payment Gateway' : 'Transfer / Konfirmasi Admin'}
                    {pay.notes ? ` • ${pay.notes}` : ''}
                  </p>
                </div>
                <div className="text-[11px] text-slate-400 sm:text-right">
                  {pay.verified_at || pay.created_at
                    ? new Date(pay.verified_at || pay.created_at || '').toLocaleString('id-ID')
                    : '-'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
