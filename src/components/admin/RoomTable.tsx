'use client';

import React from 'react';
import Link from 'next/link';
import { DoorClosed, Edit, Trash2, UserCheck, User, Wrench, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Room } from '@/lib/types';
import { formatRupiah } from '@/lib/api';

interface RoomTableProps {
  rooms: Room[];
  isLoading: boolean;
  onEditRoom: (room: Room) => void;
  onDeleteRoom: (room: Room) => void;
  onToggleStatus?: (room: Room, nextStatus: 'kosong' | 'maintenance') => void;
}

export const RoomTable: React.FC<RoomTableProps> = ({
  rooms,
  isLoading,
  onEditRoom,
  onDeleteRoom,
  onToggleStatus,
}) => {
  const renderStatusBadge = (room: Room) => {
    if (room.status === 'terisi') {
      return (
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
            Terisi
          </span>
          {room.active_tenancy && (
            <Link
              href={`/dashboard/tenancies/${room.active_tenancy.id}`}
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-teal-700 hover:underline transition-colors"
              title="Lihat detail & riwayat pembayaran penyewa"
            >
              <User className="w-3 h-3 text-sky-600 shrink-0" />
              <span className="truncate max-w-[140px]">{room.active_tenancy.tenant_name}</span>
            </Link>
          )}
        </div>
      );
    }

    if (room.status === 'dipesan') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Dipesan
        </span>
      );
    }

    if (room.status === 'maintenance') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Maintenance
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Kosong
      </span>
    );
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50/95 backdrop-blur-xs sticky top-0 z-10 border-b border-slate-200 text-xs font-bold text-slate-700 uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4 md:px-6">Kamar & Foto</th>
              <th className="py-3.5 px-4">Status & Penghuni</th>
              <th className="py-3.5 px-4">Pemilik</th>
              <th className="py-3.5 px-4">Tipe & Harga</th>
              <th className="py-3.5 px-4">Fasilitas Utama</th>
              <th className="py-3.5 px-4 md:px-6 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  Memuat data kamar...
                </td>
              </tr>
            ) : rooms.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  <DoorClosed className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Tidak ada data kamar yang sesuai kriteria filter.
                </td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* Kamar & Foto */}
                  <td className="py-3.5 px-4 md:px-6">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 relative">
                        {room.primary_image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={room.primary_image}
                            alt={room.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <DoorClosed className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span>Unit {room.room_number}</span>
                          {room.property && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/60">
                              {room.property.name}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-medium">{room.name}</div>
                      </div>
                    </div>
                  </td>

                  {/* Status & Penghuni */}
                  <td className="py-3.5 px-4">{renderStatusBadge(room)}</td>

                  {/* Pemilik */}
                  <td className="py-3.5 px-4">
                    {room.owner ? (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <UserCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{room.owner.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Belum diatur</span>
                    )}
                  </td>

                  {/* Tipe & Harga */}
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-teal-800 text-sm block">
                      {formatRupiah(room.base_price)}
                    </span>
                    <span className="font-semibold text-slate-500 capitalize text-[11px]">
                      Tipe {room.type}
                    </span>
                  </td>

                  {/* Fasilitas */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {room.facilities && room.facilities.length > 0 ? (
                        room.facilities.slice(0, 3).map((f) => (
                          <span
                            key={f.id}
                            className="inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200"
                          >
                            {f.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">Tanpa fasilitas</span>
                      )}
                      {room.facilities && room.facilities.length > 3 && (
                        <span className="text-[10px] text-slate-500 font-semibold px-1 py-0.5">
                          +{room.facilities.length - 3} lainnya
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Aksi */}
                  <td className="py-3.5 px-4 md:px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {onToggleStatus && room.status !== 'terisi' && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleStatus(
                              room,
                              room.status === 'maintenance' ? 'kosong' : 'maintenance'
                            )
                          }
                          className={`p-2 rounded-xl border border-transparent transition cursor-pointer ${
                            room.status === 'maintenance'
                              ? 'text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200'
                              : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50 hover:border-amber-200'
                          }`}
                          title={
                            room.status === 'maintenance'
                              ? 'Tandai Selesai Perbaikan (Kosong)'
                              : 'Tandai Sedang Perbaikan (Maintenance)'
                          }
                        >
                          {room.status === 'maintenance' ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <Wrench className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => onEditRoom(room)}
                        className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 border border-transparent hover:border-teal-200 transition cursor-pointer"
                        title="Edit Kamar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        id={`delete-room-btn-${room.room_number}`}
                        data-testid={`delete-room-${room.id}`}
                        onClick={() => onDeleteRoom(room)}
                        className={`p-2 rounded-xl border border-transparent transition cursor-pointer ${
                          room.status === 'terisi'
                            ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50 hover:border-amber-200'
                            : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200'
                        }`}
                        title={
                          room.status === 'terisi'
                            ? 'Kamar terisi sewa aktif (Klik untuk melihat info)'
                            : 'Hapus Kamar'
                        }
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
