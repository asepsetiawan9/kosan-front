'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Owner } from '@/lib/types';

const ownerSchema = z.object({
  name: z.string().min(2, 'Nama pemilik wajib diisi'),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().email('Format email tidak valid').optional().or(z.literal('')),
  npwp: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  bank_name: z.string().optional().or(z.literal('')),
  bank_account_number: z.string().optional().or(z.literal('')),
  bank_account_holder: z.string().optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  is_active: z.boolean().optional(),
});

export type OwnerFormValues = z.infer<typeof ownerSchema>;

interface OwnerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingOwner: Owner | null;
  onSubmit: (values: OwnerFormValues) => Promise<void>;
  errorMessage: string | null;
}

export const OwnerFormModal: React.FC<OwnerFormModalProps> = ({
  isOpen,
  onClose,
  editingOwner,
  onSubmit,
  errorMessage,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OwnerFormValues>({
    resolver: zodResolver(ownerSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      npwp: '',
      address: '',
      bank_name: '',
      bank_account_number: '',
      bank_account_holder: '',
      notes: '',
      is_active: true,
    },
  });

  React.useEffect(() => {
    if (editingOwner) {
      reset({
        name: editingOwner.name,
        phone: editingOwner.phone || '',
        email: editingOwner.email || '',
        npwp: editingOwner.npwp || '',
        address: editingOwner.address || '',
        bank_name: editingOwner.bank_name || '',
        bank_account_number: editingOwner.bank_account_number || '',
        bank_account_holder: editingOwner.bank_account_holder || '',
        notes: editingOwner.notes || '',
        is_active: editingOwner.is_active,
      });
    } else {
      reset({
        name: '',
        phone: '',
        email: '',
        npwp: '',
        address: '',
        bank_name: '',
        bank_account_number: '',
        bank_account_holder: '',
        notes: '',
        is_active: true,
      });
    }
  }, [editingOwner, reset, isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingOwner ? `Edit Pemilik: ${editingOwner.name}` : 'Tambah Pemilik Kamar Baru'}
      description="Kelola informasi pemilik unit kamar, kontak, dan rekening pencairan bagi hasil/pendapatan"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        <Input
          label="Nama Lengkap Pemilik *"
          placeholder="Contoh: H. Ahmad Subarjo"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Nomor Telepon / WhatsApp"
            placeholder="081234567890"
            error={errors.phone?.message}
            {...register('phone')}
          />

          <Input
            label="Alamat Email"
            type="email"
            placeholder="pemilik@email.com"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>

        <Input
          label="NPWP (Opsional)"
          placeholder="Contoh: 12.345.678.9-012.000"
          error={errors.npwp?.message}
          {...register('npwp')}
        />

        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Alamat Lengkap</label>
          <textarea
            rows={2}
            placeholder="Jl. Contoh No. 123, Kelurahan, Kecamatan, Kota..."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            {...register('address')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <Input
            label="Nama Bank"
            placeholder="BCA / Mandiri / BRI"
            error={errors.bank_name?.message}
            {...register('bank_name')}
          />

          <Input
            label="Nomor Rekening"
            placeholder="1234567890"
            error={errors.bank_account_number?.message}
            {...register('bank_account_number')}
          />

          <Input
            label="Atas Nama Rekening"
            placeholder="H. Ahmad Subarjo"
            error={errors.bank_account_holder?.message}
            {...register('bank_account_holder')}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Catatan</label>
          <textarea
            rows={2}
            placeholder="Catatan kepemilikan atau kesepakatan pengelolaan..."
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            {...register('notes')}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="owner-is-active"
            className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            {...register('is_active')}
          />
          <label htmlFor="owner-is-active" className="text-xs font-semibold text-slate-700">
            Status Pemilik Aktif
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
            {editingOwner ? 'Simpan Perubahan' : 'Simpan Pemilik'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

