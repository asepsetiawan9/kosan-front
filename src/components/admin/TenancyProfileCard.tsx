'use client';

import React from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  CreditCard,
  DoorClosed,
  FileText,
  Mail,
  MapPin,
  Phone,
  User,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Tenancy } from '@/lib/types';
import { formatRupiah, resolveStreamUrl } from '@/lib/api';

interface TenancyProfileCardProps {
  tenancy: Tenancy;
}

export const TenancyProfileCard: React.FC<TenancyProfileCardProps> = ({ tenancy }) => {
  const room = tenancy.room;
  const property = room?.property;
  const owner = room?.owner;
  const documentUrl = resolveStreamUrl(tenancy.document_url);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Biodata Penyewa */}
      <Card className="p-5 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">{tenancy.tenant_name}</h2>
                <StatusBadge status={tenancy.status} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-teal-600" />
                  {tenancy.tenant_phone}
                </span>
                {tenancy.tenant_email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {tenancy.tenant_email}
                  </span>
                )}
              </div>
            </div>
          </div>

          {documentUrl && (
            <a
              href={documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-200 text-sky-700 bg-sky-50 hover:bg-sky-100 text-xs font-semibold transition"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Lihat Lampiran ({tenancy.document_type?.toUpperCase() || 'Dokumen'})</span>
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs">
          <div className="flex items-start gap-2.5">
            <CreditCard className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-slate-400 block">NIK / Identitas</span>
              <span className="font-mono font-semibold text-slate-800">
                {tenancy.tenant_nik || '-'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-slate-400 block">Tanggal Lahir</span>
              <span className="font-semibold text-slate-800">
                {tenancy.tenant_birth_date || '-'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Briefcase className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-slate-400 block">Pekerjaan &amp; Instansi</span>
              <span className="font-semibold text-slate-800">
                {tenancy.tenant_occupation || '-'}
                {tenancy.tenant_workplace ? ` — ${tenancy.tenant_workplace}` : ''}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-slate-400 block">Alamat Asal</span>
              <span className="font-semibold text-slate-800">
                {tenancy.tenant_address || '-'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Info Kamar & Ketentuan Sewa */}
      <Card className="p-5 space-y-3.5 bg-slate-50/70">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
          <div className="w-10 h-10 rounded-xl bg-teal-700 text-white font-black text-xs flex items-center justify-center shrink-0">
            {room?.room_number || 'KM'}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <DoorClosed className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="truncate">
                Kamar {room?.room_number || '-'} ({room?.type || '-'})
              </span>
            </div>
            {property && (
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{property.name}</span>
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Tarif Sewa Dasar</span>
            <span className="font-bold text-slate-900">
              {room ? formatRupiah(room.base_price) : '-'} / bln
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Tanggal Masuk</span>
            <span className="font-semibold text-slate-800">{tenancy.start_date}</span>
          </div>
          {tenancy.checkout_date && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Tanggal Checkout</span>
              <span className="font-semibold text-rose-600">{tenancy.checkout_date}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Jatuh Tempo Bulanan</span>
            <span className="font-semibold text-slate-800">Tanggal {tenancy.billing_due_day}</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
            <span className="text-slate-500 inline-flex items-center gap-1">
              <Wallet className="w-3.5 h-3.5 text-slate-400" />
              Uang Deposit
            </span>
            <span className="font-bold text-slate-900">
              {formatRupiah(tenancy.deposit_amount)}{' '}
              <span className="text-[10px] uppercase text-slate-500 font-semibold">
                ({tenancy.deposit_status})
              </span>
            </span>
          </div>
          {owner && (
            <div className="flex items-center justify-between">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                Pemilik Unit
              </span>
              <span className="font-semibold text-slate-800">{owner.name}</span>
            </div>
          )}
          {tenancy.deposit_deduction !== null &&
            tenancy.deposit_deduction !== undefined &&
            tenancy.deposit_deduction > 0 && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                <span className="font-bold block">
                  Potongan Deposit: {formatRupiah(tenancy.deposit_deduction)}
                </span>
                {tenancy.deduction_reason && <span>{tenancy.deduction_reason}</span>}
              </div>
            )}
        </div>
      </Card>
    </div>
  );
};
