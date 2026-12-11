'use client';

import React from 'react';
import { UserCheck, Edit, Trash2, Phone, Mail, Landmark, DoorClosed } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Owner } from '@/lib/types';

interface OwnerTableProps {
  owners: Owner[];
  isLoading: boolean;
  onEditOwner: (owner: Owner) => void;
  onDeleteOwner: (owner: Owner) => void;
}

export const OwnerTable: React.FC<OwnerTableProps> = ({
  owners,
  isLoading,
  onEditOwner,
  onDeleteOwner,
}) => {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50/95 backdrop-blur-xs sticky top-0 z-10 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4 md:px-6">Nama Pemilik</th>
              <th className="py-3.5 px-4">Kontak & Alamat</th>
              <th className="py-3.5 px-4">NPWP & Rekening Bank</th>
              <th className="py-3.5 px-4 text-center">Kepemilikan Kamar</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 md:px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  Memuat data pemilik...
                </td>
              </tr>
            ) : owners.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  <UserCheck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Belum ada data pemilik terdaftar. Klik tombol Tambah Pemilik Baru.
                </td>
              </tr>
            ) : (
              owners.map((owner) => (
                <tr key={owner.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-4 md:px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 border border-teal-200/70 flex items-center justify-center shrink-0 font-bold text-xs">
                        {owner.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{owner.name}</p>
                        {owner.notes && (
                          <p className="text-xs text-slate-400 truncate max-w-xs mt-0.5">
                            {owner.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="space-y-1 text-xs">
                      {owner.phone ? (
                        <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{owner.phone}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Tanpa No. HP</span>
                      )}
                      {owner.email && (
                        <div className="flex items-center gap-1.5 text-slate-500">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{owner.email}</span>
                        </div>
                      )}
                      {owner.address && (
                        <p className="text-[11px] text-slate-500 max-w-xs line-clamp-2" title={owner.address}>
                          {owner.address}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="space-y-1 text-xs">
                      {owner.npwp && (
                        <div className="text-[11px] font-mono font-semibold text-teal-800 bg-teal-50 border border-teal-200/60 px-2 py-0.5 rounded-md inline-block">
                          NPWP: {owner.npwp}
                        </div>
                      )}
                      {owner.bank_name || owner.bank_account_number ? (
                        <div>
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Landmark className="w-3.5 h-3.5 text-teal-600" />
                            <span>{owner.bank_name || 'Bank'}</span>
                          </div>
                          <p className="font-mono text-slate-600 mt-0.5">
                            {owner.bank_account_number || '-'}
                          </p>
                          {owner.bank_account_holder && (
                            <p className="text-[11px] text-slate-400">
                              a.n. {owner.bank_account_holder}
                            </p>
                          )}
                        </div>
                      ) : !owner.npwp ? (
                        <span className="text-xs text-slate-400 italic">Belum diatur</span>
                      ) : null}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800">
                      <DoorClosed className="w-3.5 h-3.5 text-teal-700" />
                      <span>{owner.total_rooms ?? 0} Kamar</span>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200">
                        {owner.occupied_rooms ?? 0} Terisi
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        owner.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {owner.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 md:px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditOwner(owner)}
                        className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-transparent hover:border-teal-200 transition cursor-pointer"
                        title="Edit Pemilik"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOwner(owner)}
                        className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition cursor-pointer"
                        title="Hapus Pemilik"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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

