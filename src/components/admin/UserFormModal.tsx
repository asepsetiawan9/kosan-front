'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { User } from '@/lib/types';

const userCreateSchema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter').max(100, 'Nama maksimal 100 karakter'),
    email: z.string().email('Format email tidak valid').max(150),
    phone: z
      .string()
      .regex(/^[0-9+\-\s]{8,20}$/, 'Format nomor HP tidak valid (8-20 digit/angka)')
      .optional()
      .or(z.literal('')),
    role: z.enum(['admin', 'penyewa'], {
      message: 'Pilih peran pengguna',
    }),
    password: z.string().min(8, 'Kata sandi minimal 8 karakter'),
    password_confirmation: z.string(),
    is_active: z.boolean().default(true),
    must_change_password: z.boolean().default(false),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['password_confirmation'],
  });

const userEditSchema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter').max(100, 'Nama maksimal 100 karakter'),
    email: z.string().email('Format email tidak valid').max(150),
    phone: z
      .string()
      .regex(/^[0-9+\-\s]{8,20}$/, 'Format nomor HP tidak valid (8-20 digit/angka)')
      .optional()
      .or(z.literal('')),
    role: z.enum(['admin', 'penyewa']),
    password: z
      .string()
      .min(8, 'Kata sandi baru minimal 8 karakter')
      .optional()
      .or(z.literal('')),
    password_confirmation: z.string().optional().or(z.literal('')),
    is_active: z.boolean().default(true),
    must_change_password: z.boolean().default(false),
  })
  .refine(
    (data) => {
      if (data.password && data.password.length > 0) {
        return data.password === data.password_confirmation;
      }
      return true;
    },
    {
      message: 'Konfirmasi kata sandi baru tidak cocok',
      path: ['password_confirmation'],
    }
  );

export type UserFormValues = {
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'penyewa';
  password?: string;
  password_confirmation?: string;
  is_active?: boolean;
  must_change_password?: boolean;
};

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser: User | null;
  onSubmit: (values: UserFormValues) => Promise<void>;
  errorMessage: string | null;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  editingUser,
  onSubmit,
  errorMessage,
}) => {
  const isEditing = Boolean(editingUser);
  const isSelf = Boolean(editingUser?.is_self);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserFormValues>({
    resolver: zodResolver(isEditing ? userEditSchema : userCreateSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'penyewa',
      password: '',
      password_confirmation: '',
      is_active: true,
      must_change_password: false,
    },
  });

  React.useEffect(() => {
    if (editingUser) {
      reset({
        name: editingUser.name,
        email: editingUser.email,
        phone: editingUser.phone || '',
        role: editingUser.role,
        password: '',
        password_confirmation: '',
        is_active: editingUser.is_active ?? true,
        must_change_password: editingUser.must_change_password,
      });
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        role: 'penyewa',
        password: '',
        password_confirmation: '',
        is_active: true,
        must_change_password: false,
      });
    }
  }, [editingUser, reset, isOpen]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit Pengguna: ${editingUser?.name}` : 'Tambah Pengguna Baru'}
      description="Kelola akun pengguna untuk akses Portal Admin maupun Portal Penyewa"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        {isSelf && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
            <strong>Catatan:</strong> Anda sedang mengedit akun Anda sendiri. Role dan status aktif akun tidak dapat diubah dari sini.
          </div>
        )}

        <Input
          label="Nama Lengkap *"
          placeholder="Contoh: Asep Setiawan"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Alamat Email *"
            type="email"
            placeholder="user@kosan.com"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Nomor WhatsApp / HP"
            placeholder="081234567890"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Peran Pengguna (Role) *"
            error={errors.role?.message}
            disabled={isSelf}
            {...register('role')}
          >
            <option value="penyewa">Penyewa (Portal Penghuni)</option>
            <option value="admin">Administrator (Akses Penuh)</option>
          </Select>

          <div className="space-y-2 pt-1 sm:pt-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                disabled={isSelf}
                className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 disabled:opacity-50"
                {...register('is_active')}
              />
              <span className="text-xs font-semibold text-slate-700">
                Akun Aktif (Dapat Login)
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                {...register('must_change_password')}
              />
              <span className="text-xs font-semibold text-slate-700">
                Wajib Ganti Password saat Login Berikutnya
              </span>
            </label>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-700 mb-3">
            {isEditing ? 'Ubah Kata Sandi (Kosongkan jika tidak ingin mengubah)' : 'Kata Sandi Awal *'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={isEditing ? 'Kata Sandi Baru' : 'Kata Sandi *'}
              type="password"
              placeholder="Minimal 8 karakter"
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="Konfirmasi Kata Sandi"
              type="password"
              placeholder="Ulangi kata sandi"
              error={errors.password_confirmation?.message}
              {...register('password_confirmation')}
            />
          </div>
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
            {isEditing ? 'Simpan Perubahan' : 'Buat Pengguna'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
