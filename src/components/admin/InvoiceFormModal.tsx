'use client';

import React, { useMemo, useState } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { SearchableSelect, SearchableSelectOption } from '@/components/ui/SearchableSelect';
import { Button } from '@/components/ui/Button';
import { InvoiceItemRow } from '@/components/admin/InvoiceItemRow';
import { Invoice, Tenancy } from '@/lib/types';
import { formatRupiah } from '@/lib/api';
import { matchesDoorSearch } from '@/lib/doorSearch';

const itemSchema = z.object({
  description: z.string().min(1, 'Deskripsi wajib diisi'),
  amount: z.number().min(1000, 'Nominal minimal Rp 1.000'),
  item_type: z.enum(['sewa', 'deposit', 'listrik', 'air', 'denda', 'lain_lain']),
});

export const invoiceSchema = z.object({
  tenancy_id: z.string().min(1, 'Pilih penyewa'),
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Format periode YYYY-MM'),
  due_date: z.string().min(1, 'Tanggal jatuh tempo ke-1 wajib diisi'),
  due_date_2: z.string().optional().or(z.literal('')),
  due_date_3: z.string().optional().or(z.literal('')),
  items: z.array(itemSchema).min(1, 'Minimal 1 baris rincian item'),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

interface InvoiceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTenancies: Tenancy[];
  editingInvoice?: Invoice | null;
  defaultTenancyId?: string;
  onSubmit: (values: InvoiceFormValues) => Promise<void> | void;
  errorMessage: string | null;
}

const addDays = (dateStr: string, days: number): string => {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    const utcDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    utcDate.setUTCDate(utcDate.getUTCDate() + days);
    return utcDate.toISOString().split('T')[0];
  }
  const fallback = new Date(dateStr);
  if (Number.isNaN(fallback.getTime())) return '';
  fallback.setDate(fallback.getDate() + days);
  return fallback.toISOString().split('T')[0];
};

const computeDueDateForPeriod = (period: string, billingDueDay?: number): string => {
  const match = /^(\d{4})-(\d{2})$/.exec(period);
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const daysInMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(Math.max(Number(billingDueDay || 1), 1), daysInMonth);
  return `${match[1]}-${match[2]}-${String(safeDay).padStart(2, '0')}`;
};

export const InvoiceFormModal: React.FC<InvoiceFormModalProps> = ({
  isOpen,
  onClose,
  activeTenancies,
  editingInvoice,
  defaultTenancyId,
  onSubmit,
  errorMessage,
}) => {
  const [defaultDueDates] = useState(() => {
    const due1 = addDays(new Date().toISOString().split('T')[0], 3);
    return {
      due1,
      due2: addDays(due1, 3),
      due3: addDays(due1, 7),
    };
  });
  const defaultDue1 = defaultDueDates.due1;
  const defaultDue2 = defaultDueDates.due2;
  const defaultDue3 = defaultDueDates.due3;

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      tenancy_id: '',
      period: new Date().toISOString().slice(0, 7),
      due_date: defaultDue1,
      due_date_2: defaultDue2,
      due_date_3: defaultDue3,
      items: [{ description: 'Biaya Sewa Kamar Bulanan', amount: 1500000, item_type: 'sewa' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  React.useEffect(() => {
    if (!isOpen) return;

    if (editingInvoice) {
      const d1 = editingInvoice.due_date_1 || editingInvoice.due_date || defaultDue1;
      reset({
        tenancy_id: editingInvoice.tenancy_id,
        period: editingInvoice.period,
        due_date: d1,
        due_date_2: editingInvoice.due_date_2 || addDays(d1, 3),
        due_date_3: editingInvoice.due_date_3 || addDays(d1, 7),
        items:
          editingInvoice.items && editingInvoice.items.length > 0
            ? editingInvoice.items.map((item) => ({
                description: item.description,
                amount: Number(item.amount),
                item_type: item.item_type,
              }))
            : [{ description: 'Biaya Sewa Kamar Bulanan', amount: Number(editingInvoice.total_amount), item_type: 'sewa' }],
      });
    } else {
      const currentPeriod = new Date().toISOString().slice(0, 7);
      const presetTenancy = defaultTenancyId
        ? activeTenancies.find((t) => t.id === defaultTenancyId)
        : undefined;
      const presetDue1 = presetTenancy
        ? computeDueDateForPeriod(currentPeriod, presetTenancy.billing_due_day) || defaultDue1
        : defaultDue1;
      const presetAmount = Number(presetTenancy?.room?.base_price || 0) || 1500000;
      const presetDesc = presetTenancy
        ? `Biaya Sewa Kamar ${presetTenancy.room?.room_number || '-'} Periode ${currentPeriod}`
        : 'Biaya Sewa Kamar Bulanan';

      reset({
        tenancy_id: defaultTenancyId || '',
        period: currentPeriod,
        due_date: presetDue1,
        due_date_2: addDays(presetDue1, 3),
        due_date_3: addDays(presetDue1, 7),
        items: [{ description: presetDesc, amount: presetAmount, item_type: 'sewa' }],
      });
    }
  }, [isOpen, editingInvoice, defaultTenancyId, activeTenancies, reset, defaultDue1, defaultDue2, defaultDue3]);

  const selectedTenancyId = useWatch({ control, name: 'tenancy_id' });
  const watchItems = useWatch({ control, name: 'items' }) || [];
  const totalCalculated = watchItems.reduce(
    (acc, curr) => acc + (Number(curr.amount) || 0),
    0
  );

  const tenancyOptions = useMemo<SearchableSelectOption[]>(() => {
    const list: Tenancy[] = [...activeTenancies];
    if (
      editingInvoice?.tenancy &&
      !list.some((t) => t.id === editingInvoice.tenancy_id)
    ) {
      list.unshift(editingInvoice.tenancy);
    }

    return list.map((t) => {
      const roomNum = t.room?.room_number || '-';
      const roomName = t.room?.name || '';
      const propName = t.room?.property?.name;
      const basePrice = Number(t.room?.base_price || 0);

      return {
        value: t.id,
        label: `${t.tenant_name} — Kamar ${roomNum}`,
        sublabel: `${propName ? `${propName} • ` : ''}Jatuh Tempo Tgl ${t.billing_due_day}/bln${t.tenant_phone ? ` • ${t.tenant_phone}` : ''}`,
        badge: basePrice > 0 ? formatRupiah(basePrice) : undefined,
        matchFn: (q: string) => {
          const lower = q.toLowerCase();
          return (
            t.tenant_name.toLowerCase().includes(lower) ||
            (t.tenant_phone || '').toLowerCase().includes(lower) ||
            (propName || '').toLowerCase().includes(lower) ||
            matchesDoorSearch(`${roomNum} ${roomName}`, q)
          );
        },
      };
    });
  }, [activeTenancies, editingInvoice]);

  const handleTenancyChange = (tenancyId: string) => {
    setValue('tenancy_id', tenancyId, { shouldValidate: true });

    const tenancy = activeTenancies.find((t) => t.id === tenancyId);
    if (!tenancy || editingInvoice) return;

    const currentPeriod = getValues('period') || new Date().toISOString().slice(0, 7);
    const due1 = computeDueDateForPeriod(currentPeriod, tenancy.billing_due_day);
    if (due1) {
      setValue('due_date', due1, { shouldValidate: true });
      setValue('due_date_2', addDays(due1, 3));
      setValue('due_date_3', addDays(due1, 7));
    }

    const currentItems = getValues('items') || [];
    if (currentItems.length > 0 && currentItems[0].item_type === 'sewa') {
      const roomPrice = Number(tenancy.room?.base_price || 0);
      if (roomPrice > 0) {
        setValue('items.0.amount', roomPrice, { shouldValidate: true });
      }
      setValue(
        'items.0.description',
        `Biaya Sewa Kamar ${tenancy.room?.room_number || '-'} Periode ${currentPeriod}`
      );
    }
  };

  const handlePeriodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextPeriod = e.target.value;
    setValue('period', nextPeriod, { shouldValidate: true });

    if (!/^\d{4}-\d{2}$/.test(nextPeriod)) return;

    const currentTenancyId = getValues('tenancy_id');
    const tenancy = activeTenancies.find((t) => t.id === currentTenancyId);
    const fallbackDay = Number((getValues('due_date') || '').split('-')[2]) || 1;
    const targetDay = tenancy?.billing_due_day ?? fallbackDay;
    const due1 = computeDueDateForPeriod(nextPeriod, targetDay);
    if (due1) {
      setValue('due_date', due1, { shouldValidate: true });
      setValue('due_date_2', addDays(due1, 3));
      setValue('due_date_3', addDays(due1, 7));
    }

    if (!editingInvoice && tenancy) {
      const currentItems = getValues('items') || [];
      if (
        currentItems.length > 0 &&
        currentItems[0].item_type === 'sewa' &&
        currentItems[0].description.startsWith('Biaya Sewa Kamar')
      ) {
        setValue(
          'items.0.description',
          `Biaya Sewa Kamar ${tenancy.room?.room_number || '-'} Periode ${nextPeriod}`
        );
      }
    }
  };

  const handleDue1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue('due_date', val, { shouldValidate: true });
    if (val) {
      setValue('due_date_2', addDays(val, 3));
      setValue('due_date_3', addDays(val, 7));
      const derivedPeriod = val.slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(derivedPeriod)) {
        setValue('period', derivedPeriod, { shouldValidate: true });
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingInvoice ? `Edit Tagihan ${editingInvoice.invoice_number}` : 'Penerbitan Tagihan Manual'}
      description="Atur jatuh tempo bertingkat (JT ke-1, JT ke-2, JT ke-3) dan rincian biaya sewa"
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SearchableSelect
            label="Pilih Penyewa Aktif *"
            value={selectedTenancyId || ''}
            onChange={handleTenancyChange}
            options={tenancyOptions}
            placeholder="-- Pilih Penyewa / Kamar --"
            searchPlaceholder="Cari nama penyewa, no. pintu (P01), atau kosan..."
            emptyMessage="Belum ada penyewa aktif terdaftar."
            countLabel={(shown, total) => `Menampilkan ${shown} dari ${total} penyewa aktif`}
            disabled={Boolean(editingInvoice || defaultTenancyId)}
            clearable={!editingInvoice && !defaultTenancyId}
            error={errors.tenancy_id?.message}
          />

          <Input
            label="Periode Tagihan (YYYY-MM) *"
            type="month"
            error={errors.period?.message}
            {...register('period')}
            onChange={handlePeriodChange}
          />
        </div>

        {/* Jatuh Tempo Bertingkat (JT ke-1, JT ke-2, JT ke-3) */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
          <p className="text-xs font-bold text-slate-700">
            Pengaturan Jatuh Tempo Bertingkat (JT ke-1, JT ke-2, JT ke-3)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Jatuh Tempo ke-1 *"
              type="date"
              error={errors.due_date?.message}
              {...register('due_date')}
              onChange={handleDue1Change}
            />

            <Input
              label="Jatuh Tempo ke-2"
              type="date"
              error={errors.due_date_2?.message}
              {...register('due_date_2')}
            />

            <Input
              label="Jatuh Tempo ke-3"
              type="date"
              error={errors.due_date_3?.message}
              {...register('due_date_3')}
            />
          </div>
        </div>

        {/* Line Items Repeater */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Rincian Item Biaya (Line Items) *
            </label>
            <button
              type="button"
              onClick={() => append({ description: '', amount: 0, item_type: 'lain_lain' })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Baris
            </button>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {fields.map((field, index) => (
              <InvoiceItemRow
                key={field.id}
                index={index}
                register={register}
                errors={errors}
                onRemove={remove}
                canRemove={fields.length > 1}
              />
            ))}
          </div>

          {errors.items?.message && (
            <p className="text-xs text-rose-600">{errors.items.message}</p>
          )}
        </div>

        {/* Total Calculation */}
        <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200/80 flex items-center justify-between text-teal-950">
          <span className="text-xs font-medium">Total Akumulasi Tagihan:</span>
          <span className="text-lg font-black text-teal-800">
            {formatRupiah(totalCalculated)}
          </span>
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
            {editingInvoice ? 'Simpan Perubahan Tagihan' : 'Terbitkan Tagihan Sekarang'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
