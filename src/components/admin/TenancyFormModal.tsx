'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Upload, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { WaNumberInput } from '@/components/ui/WaNumberInput';
import { Room } from '@/lib/types';
import { formatRupiah } from '@/lib/api';

const optionalNumber = z.preprocess(
  (val) => (val === '' || val === null || val === undefined || Number.isNaN(Number(val)) ? 0 : Number(val)),
  z.number().min(0, 'Deposit tidak boleh negatif')
);

export const tenancySchema = z.object({
  room_id: z.string().min(1, 'Pilih kamar yang akan disewa'),
  tenant_name: z.string().min(2, 'Nama penyewa wajib diisi'),
  tenant_phone: z.string().min(8, 'Nomor telepon/WhatsApp wajib diisi'),
  tenant_email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
  tenant_nik: z.string().max(30, 'NIK maksimal 30 karakter').optional().or(z.literal('')),
  tenant_birth_date: z.string().optional().or(z.literal('')),
  tenant_address: z.string().optional().or(z.literal('')),
  tenant_occupation: z.string().max(100, 'Pekerjaan maksimal 100 karakter').optional().or(z.literal('')),
  tenant_workplace: z.string().max(255, 'Tempat bekerja maksimal 255 karakter').optional().or(z.literal('')),
  document_type: z.enum(['ktp', 'kk', 'sim', 'lainnya']).optional(),
  start_date: z.string().min(1, 'Tanggal mulai sewa wajib diisi'),
  billing_due_day: z.number().min(1).max(31, 'Tanggal jatuh tempo 1 - 31'),
  deposit_amount: optionalNumber.optional(),
  create_first_invoice: z.boolean().optional(),
});

export type TenancyFormValues = {
  room_id: string;
  tenant_name: string;
  tenant_phone: string;
  tenant_email?: string;
  tenant_nik?: string;
  tenant_birth_date?: string;
  tenant_address?: string;
  tenant_occupation?: string;
  tenant_workplace?: string;
  document_type?: 'ktp' | 'kk' | 'sim' | 'lainnya';
  documentFile?: File | null;
  start_date: string;
  billing_due_day: number;
  deposit_amount?: number;
  create_first_invoice?: boolean;
};

interface TenancyFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableRooms: Room[];
  onSubmit: (values: TenancyFormValues) => Promise<void> | void;
  errorMessage: string | null;
}

export const TenancyFormModal: React.FC<TenancyFormModalProps> = ({
  isOpen,
  onClose,
  availableRooms,
  onSubmit,
  errorMessage,
}) => {
  const [documentFile, setDocumentFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TenancyFormValues>({
    resolver: zodResolver(tenancySchema) as any,
    defaultValues: {
      billing_due_day: 1,
      deposit_amount: 0,
      create_first_invoice: true,
      start_date: new Date().toISOString().split('T')[0],
      tenant_name: '',
      tenant_phone: '',
      tenant_email: '',
      tenant_nik: '',
      tenant_birth_date: '',
      tenant_address: '',
      tenant_occupation: '',
      tenant_workplace: '',
      document_type: 'ktp',
      room_id: '',
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      setDocumentFile(null);
      reset({
        billing_due_day: 1,
        deposit_amount: 0,
        create_first_invoice: true,
        start_date: new Date().toISOString().split('T')[0],
        tenant_name: '',
        tenant_phone: '',
        tenant_email: '',
        tenant_nik: '',
        tenant_birth_date: '',
        tenant_address: '',
        tenant_occupation: '',
        tenant_workplace: '',
        document_type: 'ktp',
        room_id: '',
      });
    }
  }, [isOpen, reset]);

  const handleFormSubmit = async (values: TenancyFormValues) => {
    await onSubmit({
      ...values,
      deposit_amount: values.deposit_amount ?? 0,
      documentFile,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registrasi Penyewa Baru"
      description="Pilih unit kamar dan isi kelengkapan profil penghuni untuk aktivasi sewa"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        <Select
          label="Pilih Unit Kamar *"
          error={errors.room_id?.message}
          {...register('room_id')}
        >
          <option value="">-- Pilih Unit Kamar --</option>
          {availableRooms.map((room) => (
            <option key={room.id} value={room.id}>
              Kamar {room.room_number} ({room.type.toUpperCase()}) — {formatRupiah(room.base_price)}/bln
            </option>
          ))}
        </Select>

        <Input
          label="Nama Lengkap Penyewa *"
          placeholder="Contoh: Budi Santoso"
          error={errors.tenant_name?.message}
          {...register('tenant_name')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <WaNumberInput
            label="Nomor WhatsApp / HP"
            placeholder="Contoh: 081234567890"
            value={watch('tenant_phone')}
            onChange={(norm) => setValue('tenant_phone', norm, { shouldValidate: true })}
            error={errors.tenant_phone?.message}
            required
          />

          <Input
            label="Alamat Email (Opsional)"
            type="email"
            placeholder="budi@example.com"
            error={errors.tenant_email?.message}
            {...register('tenant_email')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="NIK (Opsional)"
            placeholder="16 digit Nomor Induk Kependudukan"
            error={errors.tenant_nik?.message}
            {...register('tenant_nik')}
          />

          <Input
            label="Tanggal Lahir (Opsional)"
            type="date"
            error={errors.tenant_birth_date?.message}
            {...register('tenant_birth_date')}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1 block">
            Alamat Lengkap (Opsional)
          </label>
          <textarea
            rows={2}
            placeholder="Alamat sesuai KTP / domisili asal..."
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            {...register('tenant_address')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Pekerjaan (Opsional)"
            placeholder="Contoh: Karyawan Swasta / Mahasiswa"
            error={errors.tenant_occupation?.message}
            {...register('tenant_occupation')}
          />

          <Input
            label="Tempat Bekerja / Kampus (Opsional)"
            placeholder="Contoh: PT Maju Jaya / Universitas..."
            error={errors.tenant_workplace?.message}
            {...register('tenant_workplace')}
          />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Select
              label="Jenis Dokumen"
              error={errors.document_type?.message}
              {...register('document_type')}
            >
              <option value="ktp">KTP</option>
              <option value="kk">Kartu Keluarga (KK)</option>
              <option value="sim">SIM</option>
              <option value="lainnya">Lainnya</option>
            </Select>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 mb-1 block">
                Upload Dokumen Identitas (Opsional — JPG/PNG/PDF, maks 5MB)
              </label>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center gap-2 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-teal-500 transition truncate">
                  <Upload className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="truncate text-slate-600">
                    {documentFile ? documentFile.name : 'Pilih file dokumen...'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setDocumentFile(file);
                    }}
                  />
                </label>
                {documentFile && (
                  <button
                    type="button"
                    onClick={() => setDocumentFile(null)}
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Hapus file terpilih"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Tanggal Mulai Sewa *"
            type="date"
            error={errors.start_date?.message}
            {...register('start_date')}
          />

          <Input
            label="Tanggal Jatuh Tempo Bulanan (1–31) *"
            type="number"
            min={1}
            max={31}
            error={errors.billing_due_day?.message}
            {...register('billing_due_day', { valueAsNumber: true })}
          />
        </div>

        <Input
          label="Nominal Uang Jaminan / Deposit Awal (Rp, Opsional)"
          type="number"
          min={0}
          placeholder="0 (kosongkan jika tanpa deposit)"
          error={errors.deposit_amount?.message}
          {...register('deposit_amount', {
            setValueAs: (v) => (v === '' || v === null || v === undefined ? 0 : Number(v)),
          })}
        />

        <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/70 flex items-start gap-3">
          <input
            type="checkbox"
            id="create_first_invoice"
            className="mt-1 w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
            {...register('create_first_invoice')}
          />
          <label htmlFor="create_first_invoice" className="text-xs text-teal-900 cursor-pointer">
            <span className="font-bold block">Terbitkan Tagihan Pertama Otomatis</span>
            Sistem akan membuat tagihan sewa bulan ke-1 beserta deposit (jika ada) secara otomatis dalam 1 transaksi database.
          </label>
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
            Simpan & Aktifkan Sewa
          </Button>
        </div>
      </form>
    </Modal>
  );
};
