'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarClock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Invoice } from '@/lib/types';
import { formatRupiah } from '@/lib/api';

const promiseSchema = z.object({
  promised_date: z.string().min(1, 'Tanggal janji bayar wajib diisi'),
  promised_amount: z.number().min(1000, 'Nominal janji bayar minimal Rp 1.000'),
  notes: z.string().optional().or(z.literal('')),
});

export type PaymentPromiseFormValues = z.infer<typeof promiseSchema>;

interface PaymentPromiseModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onSubmit: (values: PaymentPromiseFormValues) => Promise<void>;
  errorMessage: string | null;
}

export const PaymentPromiseModal: React.FC<PaymentPromiseModalProps> = ({
  isOpen,
  onClose,
  invoice,
  onSubmit,
  errorMessage,
}) => {
  const [defaultDate] = React.useState(
    () => new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const remainingAmount = invoice
    ? Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount))
    : 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PaymentPromiseFormValues>({
    resolver: zodResolver(promiseSchema),
    defaultValues: {
      promised_date: defaultDate,
      promised_amount: remainingAmount,
      notes: '',
    },
  });

  React.useEffect(() => {
    if (invoice && isOpen) {
      reset({
        promised_date: invoice.active_promise?.promised_date || defaultDate,
        promised_amount:
          invoice.active_promise?.promised_amount ||
          Math.max(0, Number(invoice.total_amount) - Number(invoice.paid_amount)),
        notes: invoice.active_promise?.notes || '',
      });
    }
  }, [invoice, isOpen, reset, defaultDate]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Catat Janji Bayar Penghuni"
      description="Simpan komitmen tanggal pembayaran penghuni untuk pemantauan jatuh tempo"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        {invoice && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">No. Tagihan:</span>
              <span className="font-mono font-bold text-slate-900">{invoice.invoice_number}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Penyewa & Kamar:</span>
              <span className="font-semibold text-slate-800">
                {invoice.tenancy?.tenant_name} — Kamar {invoice.tenancy?.room?.room_number}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Sisa Tagihan:</span>
              <span className="font-bold text-teal-800">{formatRupiah(remainingAmount)}</span>
            </div>
          </div>
        )}

        <Input
          label="Tanggal Janji Bayar *"
          type="date"
          error={errors.promised_date?.message}
          {...register('promised_date')}
        />

        <Input
          label="Nominal yang Dijanjikan (Rp) *"
          type="number"
          error={errors.promised_amount?.message}
          {...register('promised_amount', { valueAsNumber: true })}
        />

        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
            Catatan / Alasan Penundaan
          </label>
          <textarea
            rows={3}
            placeholder="Contoh: Menunggu pencairan gaji tanggal 10..."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            {...register('notes')}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="gradient-emerald-glow shadow-emerald-glow cursor-pointer"
          >
            <CalendarClock className="w-4 h-4" />
            Simpan Janji Bayar
          </Button>
        </div>
      </form>
    </Modal>
  );
};

