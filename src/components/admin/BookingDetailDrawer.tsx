'use client';

import React, { useState } from 'react';
import { X, ExternalLink, ShieldCheck, Handshake, CheckCircle2, Loader2 } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Booking } from '@/lib/types';
import { formatRupiah, resolveStreamUrl } from '@/lib/api';

export interface NegotiateBookingPayload {
  bookingId: string;
  offered_price: number;
  party: 'admin' | 'calon_penghuni';
  notes: string;
  accept_deal: boolean;
}

interface BookingDetailDrawerProps {
  booking: Booking | null;
  onClose: () => void;
  onApprove: (booking: Booking) => void;
  onReject: (booking: Booking) => void;
  onOpenKtpModal?: (url: string, name: string, mime?: string | null) => void;
  onNegotiate?: (payload: NegotiateBookingPayload) => Promise<void>;
  isNegotiating?: boolean;
}

interface DrawerContentProps {
  booking: Booking;
  onClose: () => void;
  onApprove: (booking: Booking) => void;
  onReject: (booking: Booking) => void;
  onOpenKtpModal?: (url: string, name: string, mime?: string | null) => void;
  onNegotiate?: (payload: NegotiateBookingPayload) => Promise<void>;
  isNegotiating: boolean;
}

const BookingDetailDrawerContent: React.FC<DrawerContentProps> = ({
  booking,
  onClose,
  onApprove,
  onReject,
  onOpenKtpModal,
  onNegotiate,
  isNegotiating,
}) => {
  const [offeredPrice, setOfferedPrice] = useState<number>(
    Number(booking.agreed_price || booking.offered_price || booking.room?.base_price || 0)
  );
  const [party, setParty] = useState<'calon_penghuni' | 'admin'>('calon_penghuni');
  const [notes, setNotes] = useState<string>('');

  const ktpUrl = resolveStreamUrl(booking.ktp_preview_url);

  const handleSaveOffer = async (acceptDeal: boolean) => {
    if (!onNegotiate || offeredPrice <= 0) return;
    await onNegotiate({
      bookingId: booking.id,
      offered_price: offeredPrice,
      party,
      notes,
      accept_deal: acceptDeal,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-slate-900">
            Detail Permohonan Booking &amp; Negosiasi Harga
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Nama Lengkap</span>
              <span className="font-bold text-slate-800 text-sm">{booking.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Nomor WhatsApp</span>
              <span className="font-semibold text-slate-800">{booking.phone}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Alamat Email</span>
              <span className="text-slate-700">{booking.email || '-'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Rencana Masuk</span>
              <span className="font-semibold text-teal-800">{booking.requested_move_in}</span>
            </div>
          </div>

          {/* Room Info */}
          <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200/80 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-teal-700">Kamar Dipilih</span>
              <p className="font-bold text-slate-900 text-sm">
                Unit {booking.room?.room_number} • {booking.room?.name}
              </p>
              <p className="text-[11px] text-slate-500">
                Harga Standar: {booking.room ? formatRupiah(booking.room.base_price) : '-'} / bln
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          {/* Menu Negosiasi Harga */}
          <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Handshake className="w-4 h-4 text-indigo-700" />
                <span className="text-xs font-bold text-indigo-950">Menu Negosiasi Harga Sewa</span>
              </div>
              {booking.agreed_price ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Disepakati: {formatRupiah(booking.agreed_price)}
                </span>
              ) : booking.offered_price ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  Tawaran Terakhir: {formatRupiah(booking.offered_price)}
                </span>
              ) : null}
            </div>

            {booking.status === 'menunggu' && onNegotiate && (
              <div className="space-y-2.5 bg-white p-3.5 rounded-xl border border-indigo-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Pihak Penawar
                    </label>
                    <select
                      value={party}
                      onChange={(e) => setParty(e.target.value as 'calon_penghuni' | 'admin')}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                    >
                      <option value="calon_penghuni">Tawaran Calon Penghuni</option>
                      <option value="admin">Counter-Offer Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Nominal Harga (Rp / Bulan)
                    </label>
                    <input
                      type="number"
                      value={offeredPrice}
                      onChange={(e) => setOfferedPrice(Number(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Catatan Negosiasi
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Diskon khusus kontrak langsung 6 bulan..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isNegotiating || offeredPrice <= 0}
                    onClick={() => handleSaveOffer(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer disabled:opacity-50"
                  >
                    Catat Tawaran
                  </button>
                  <button
                    type="button"
                    disabled={isNegotiating || offeredPrice <= 0}
                    onClick={() => handleSaveOffer(true)}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isNegotiating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Sepakati Harga Ini
                  </button>
                </div>
              </div>
            )}

            {/* Riwayat Negosiasi */}
            {booking.negotiations && booking.negotiations.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase text-indigo-800 block">
                  Riwayat Tawar-Menawar
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {booking.negotiations.map((neg) => (
                    <div
                      key={neg.id}
                      className="p-2.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <span className="font-bold text-slate-800">
                          {neg.party === 'admin' ? 'Admin' : 'Calon Penghuni'}:{' '}
                          {formatRupiah(neg.offered_price)}
                        </span>
                        {neg.notes && <p className="text-slate-500 mt-0.5">{neg.notes}</p>}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {neg.created_at
                          ? new Date(neg.created_at).toLocaleDateString('id-ID')
                          : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* KTP Document Access */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <span className="text-xs font-bold text-slate-800 block">
              Dokumen Identitas (KTP)
            </span>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Berkas KTP disimpan di storage privat. Akses pratinjau dilindungi signed URL sementara (5 menit).
            </p>

            {ktpUrl ? (
              <div className="flex items-center gap-2 pt-1">
                {onOpenKtpModal ? (
                  <button
                    type="button"
                    onClick={() => onOpenKtpModal(ktpUrl, booking.name, booking.ktp_mime)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Lihat Pratinjau KTP
                  </button>
                ) : (
                  <a
                    href={ktpUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka Berkas KTP Asli
                  </a>
                )}
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 italic">
                URL pratinjau tidak tersedia
              </span>
            )}
          </div>

          {booking.rejection_reason && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <strong>Alasan Penolakan:</strong> {booking.rejection_reason}
            </div>
          )}
        </div>

        {booking.status === 'menunggu' && (
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onReject(booking)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 cursor-pointer"
            >
              Tolak Permohonan
            </button>
            <button
              type="button"
              onClick={() => onApprove(booking)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white gradient-emerald-glow shadow-xs cursor-pointer"
            >
              Setujui &amp; Buat Sewa
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const BookingDetailDrawer: React.FC<BookingDetailDrawerProps> = ({
  booking,
  onClose,
  onApprove,
  onReject,
  onOpenKtpModal,
  onNegotiate,
  isNegotiating = false,
}) => {
  if (!booking) return null;

  return (
    <BookingDetailDrawerContent
      key={`${booking.id}-${booking.agreed_price ?? booking.offered_price ?? ''}`}
      booking={booking}
      onClose={onClose}
      onApprove={onApprove}
      onReject={onReject}
      onOpenKtpModal={onOpenKtpModal}
      onNegotiate={onNegotiate}
      isNegotiating={isNegotiating}
    />
  );
};
