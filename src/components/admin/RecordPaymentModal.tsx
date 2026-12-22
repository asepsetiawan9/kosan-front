'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { SearchableSelect, SearchableSelectOption } from '@/components/ui/SearchableSelect';
import { apiRequest, formatRupiah } from '@/lib/api';
import { matchesDoorSearch } from '@/lib/doorSearch';
import { Invoice } from '@/lib/types';

const recordPaymentSchema = z.object({
  invoice_id: z.string().min(1, 'Pilih tagihan terlebih dahulu'),
  amount: z.number().min(1000, 'Nominal pembayaran minimal Rp 1.000'),
  source: z.enum(['manual_admin', 'whatsapp', 'web']),
  paid_at: z.string().optional(),
  notes: z.string().max(1000, 'Catatan maksimal 1000 karakter').optional(),
});

type RecordPaymentFormValues = z.infer<typeof recordPaymentSchema>;

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecorded: () => void;
  tenancyId?: string;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  onRecorded,
  tenancyId,
}) => {
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: invoicesData, isLoading: loadingInvoices } = useQuery<{ data: Invoice[] }>({
    queryKey: ['unpaid-invoices-for-payment', tenancyId || 'all'],
    queryFn: () =>
      apiRequest<{ data: Invoice[] }>(
        tenancyId
          ? `admin/invoices?tenancy_id=${tenancyId}&per_page=200`
          : 'admin/invoices?per_page=200'
      ),
    enabled: isOpen,
  });

  const eligibleInvoices = useMemo(() => {
    const all = invoicesData?.data || [];
    return all.filter(
      (inv) =>
        inv.status !== 'lunas' &&
        inv.status !== 'dibatalkan' &&
        Number(inv.total_amount) - Number(inv.paid_amount) > 0
    );
  }, [invoicesData]);

  const invoiceOptions = useMemo<SearchableSelectOption[]>(() => {
    return eligibleInvoices.map((inv) => {
      const sisa = Math.max(0, Number(inv.total_amount) - Number(inv.paid_amount));
      const roomNum = inv.tenancy?.room?.room_number || '-';
      const roomName = inv.tenancy?.room?.name || '';
      const propName = inv.tenancy?.room?.property?.name;
      const tenantName = inv.tenancy?.tenant_name || 'Penyewa';
      const tenantPhone = inv.tenancy?.tenant_phone || '';

      return {
        value: inv.id,
        label: `${tenantName} — Pintu ${roomNum}`,
        sublabel: `${propName ? `${propName} • ` : ''}${inv.invoice_number} (Periode ${inv.period})`,
        badge: `Sisa ${formatRupiah(sisa)}`,
        matchFn: (q: string) => {
          const lower = q.toLowerCase();
          return (
            inv.invoice_number.toLowerCase().includes(lower) ||
            tenantName.toLowerCase().includes(lower) ||
            tenantPhone.toLowerCase().includes(lower) ||
            (propName || '').toLowerCase().includes(lower) ||
            matchesDoorSearch(`${roomNum} ${roomName}`, q)
          );
        },
      };
    });
  }, [eligibleInvoices]);

  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RecordPaymentFormValues>({
    resolver: zodResolver(recordPaymentSchema),
    defaultValues: {
      invoice_id: '',
      amount: 0,
      source: 'manual_admin',
      paid_at: todayStr,
      notes: '',
    },
  });

  const selectedInvoiceId = useWatch({ control, name: 'invoice_id' });
  const selectedInvoice = useMemo(
    () => (invoicesData?.data || []).find((inv) => inv.id === selectedInvoiceId) || null,
    [invoicesData, selectedInvoiceId]
  );

  const handleClose = () => {
    setProofFile(null);
    setSubmitError(null);
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      reset({
        invoice_id: '',
        amount: 0,
        source: 'manual_admin',
        paid_at: new Date().toISOString().split('T')[0],
        notes: '',
      });
    }
  }, [isOpen, reset]);

  useEffect(() => {
    if (isOpen && tenancyId && !selectedInvoiceId && eligibleInvoices.length === 1) {
      setValue('invoice_id', eligibleInvoices[0].id);
    }
  }, [isOpen, tenancyId, selectedInvoiceId, eligibleInvoices, setValue]);

  useEffect(() => {
    if (selectedInvoice) {
      const remaining = Math.max(
        0,
        Number(selectedInvoice.total_amount) - Number(selectedInvoice.paid_amount)
      );
      setValue('amount', remaining);
    }
  }, [selectedInvoice, setValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Ukuran berkas bukti maksimal 5MB.');
      return;
    }
    setSubmitError(null);
    setProofFile(file);
  };

  const onSubmit = async (values: RecordPaymentFormValues) => {
    setSubmitError(null);

    if (selectedInvoice) {
      const remaining = Math.max(
        0,
        Number(selectedInvoice.total_amount) - Number(selectedInvoice.paid_amount)
      );
      if (values.amount > remaining) {
        setSubmitError(
          `Nominal pembayaran tidak boleh melebihi sisa tagihan (${formatRupiah(remaining)}).`
        );
        return;
      }
    }

    try {
      const formData = new FormData();
      formData.append('invoice_id', values.invoice_id);
      formData.append('amount', String(values.amount));
      formData.append('method', 'manual_transfer');
      formData.append('source', values.source);
      if (values.paid_at) formData.append('paid_at', values.paid_at);
      if (values.notes?.trim()) formData.append('notes', values.notes.trim());
      if (proofFile) formData.append('proof_file', proofFile);

      await apiRequest('admin/payments', {
        method: 'POST',
        body: formData,
      });

      onRecorded();
      handleClose();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Gagal mencatat pembayaran.');
    }
  };

  const remainingSelected = selectedInvoice
    ? Math.max(0, Number(selectedInvoice.total_amount) - Number(selectedInvoice.paid_amount))
    : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Catat Pembayaran Baru"
      description="Rekam pembayaran tunai, transfer via WhatsApp, atau cicilan sewa langsung ke riwayat pembayaran."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Cari & Pilih Tagihan */}
        <div className="space-y-1.5">
          <SearchableSelect
            label="Pilih Tagihan Penghuni *"
            value={selectedInvoiceId || ''}
            onChange={(val) => setValue('invoice_id', val, { shouldValidate: true })}
            options={invoiceOptions}
            placeholder={`-- Pilih Tagihan (${eligibleInvoices.length} belum lunas) --`}
            searchPlaceholder="Cari nama penyewa, no. pintu (P01), kosan, atau no. tagihan..."
            emptyMessage="Semua tagihan sudah lunas atau belum ada tagihan aktif."
            countLabel={(shown, total) => `Menampilkan ${shown} dari ${total} tagihan belum lunas`}
            isLoading={loadingInvoices}
            error={errors.invoice_id?.message}
          />
          {!loadingInvoices && tenancyId && eligibleInvoices.length === 0 && (
            <p className="text-xs text-emerald-700 font-medium">
              Semua tagihan penyewa ini sudah lunas atau belum ada tagihan aktif.
            </p>
          )}
        </div>

        {/* Info Tagihan Terpilih */}
        {selectedInvoice && (
          <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">Penghuni &amp; Pintu</span>
              <span className="font-bold text-slate-900">
                {selectedInvoice.tenancy?.tenant_name || '-'} (Pintu{' '}
                {selectedInvoice.tenancy?.room?.room_number || '-'})
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Total Tagihan</span>
              <span className="font-bold text-slate-800">
                {formatRupiah(selectedInvoice.total_amount)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Sisa Belum Dibayar</span>
              <span className="font-black text-teal-800">{formatRupiah(remainingSelected)}</span>
            </div>
          </div>
        )}

        {/* Nominal & Sumber */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nominal Pembayaran (Rp) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1000}
              step={500}
              {...register('amount', { valueAsNumber: true })}
              className="w-full px-3.5 py-2 text-sm font-bold text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
            />
            {errors.amount && (
              <p className="text-xs text-rose-600 mt-1">{errors.amount.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Tanggal Bayar
            </label>
            <input
              type="date"
              {...register('paid_at')}
              className="w-full px-3.5 py-2 text-xs text-slate-800 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
            />
          </div>
        </div>

        {/* Saluran Pembayaran */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Sumber / Saluran Pembayaran
          </label>
          <select
            {...register('source')}
            className="w-full px-3.5 py-2 text-xs text-slate-800 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
          >
            <option value="manual_admin">Catat Admin / Tunai / Transfer Bank</option>
            <option value="whatsapp">Konfirmasi Transfer via WhatsApp</option>
            <option value="web">Portal Web</option>
          </select>
        </div>

        {/* Catatan */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Catatan Pembayaran (Opsional)
          </label>
          <input
            type="text"
            placeholder="Contoh: Transfer BCA a.n Budi / Bayar tunai ke penjaga kos"
            {...register('notes')}
            className="w-full px-3.5 py-2 text-xs text-slate-800 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
          />
        </div>

        {/* Lampiran Bukti Opsional */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Lampiran Bukti Transfer / Kwitansi (Opsional, JPG/PNG/PDF maks 5MB)
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          {!proofFile ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 px-4 border border-dashed border-slate-300 rounded-xl text-xs text-slate-600 hover:border-teal-500 hover:bg-teal-50/40 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Upload className="w-4 h-4 text-teal-600" />
              <span>Pilih Foto Struk atau PDF Bukti Bayar (jika ada)</span>
            </button>
          ) : (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="truncate font-semibold text-slate-800">{proofFile.name}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProofFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="text-rose-600 font-semibold px-2 hover:underline cursor-pointer"
              >
                Hapus
              </button>
            </div>
          )}
        </div>

        {submitError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="gradient-emerald-glow shadow-emerald-glow cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>Simpan Pembayaran</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
