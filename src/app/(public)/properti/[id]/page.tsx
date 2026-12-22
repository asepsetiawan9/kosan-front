'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Home,
  DoorClosed,
  Search,
} from 'lucide-react';
import { Property, Room } from '@/lib/types';
import { matchesDoorSearch } from '@/lib/doorSearch';
import { formatWaNumber } from '@/lib/api';
import { MediaGallery } from '@/components/public/MediaGallery';
import { GoogleMapsEmbed } from '@/components/public/GoogleMapsEmbed';
import { PriceRangeDisplay } from '@/components/public/PriceRangeDisplay';
import { RoomCard } from '@/components/public/RoomCard';
import { BookingModalForm } from '@/components/public/BookingModalForm';
import { useSiteSettings } from '@/components/public/SiteSettingsProvider';

export default function PublicPropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const propertyId = resolvedParams.id;
  const siteSettings = useSiteSettings();

  const [property, setProperty] = useState<Property | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [roomSearch, setRoomSearch] = useState<string>('');
  const [roomTypeFilter, setRoomTypeFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshPropertyDetail = useCallback(async () => {
    try {
      const res = await fetch(`/api/proxy/public/properties/${propertyId}`);
      if (res.ok) {
        const json = await res.json();
        if (json?.data) {
          setProperty(json.data);
        }
      }
    } catch {
      // Abaikan refresh background error
    }
  }, [propertyId]);

  useEffect(() => {
    let active = true;

    const fetchPropertyDetail = async () => {
      try {
        const res = await fetch(`/api/proxy/public/properties/${propertyId}`);
        if (!res.ok) {
          throw new Error('Properti tidak ditemukan atau terjadi kesalahan.');
        }
        const json = await res.json();
        if (active) {
          setProperty(json.data);
          setError(null);
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat detail properti');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchPropertyDetail();

    return () => {
      active = false;
    };
  }, [propertyId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="h-6 w-32 bg-slate-200 rounded animate-pulse" />
          <div className="h-96 bg-slate-200 rounded-3xl animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-64 bg-slate-200 rounded-2xl animate-pulse" />
            <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Properti Tidak Ditemukan</h2>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          {error || 'Data properti yang Anda cari tidak tersedia.'}
        </p>
        <Link
          href="/properti"
          className="mt-5 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-md transition-colors"
        >
          Lihat Semua Properti
        </Link>
      </div>
    );
  }

  const allRooms = (property.rooms || []).filter(
    (room) => room.status !== 'terisi' && room.status !== 'maintenance'
  );
  const filteredRooms = allRooms.filter((room) => {
    const matchesType = roomTypeFilter === 'all' || room.type === roomTypeFilter;
    const matchesSearch =
      !roomSearch.trim() || matchesDoorSearch(`${room.room_number} ${room.name}`, roomSearch);
    return matchesType && matchesSearch;
  });

  const propertyAssurances = siteSettings?.property_assurances || [];
  const rawContactPhone =
    property.owner_phone || siteSettings?.contact_whatsapp || siteSettings?.contact_phone || '';
  const waNumber = formatWaNumber(property.owner_phone || siteSettings?.contact_whatsapp);
  const waText = encodeURIComponent(
    `Halo Pengelola ${property.name}, saya tertarik untuk menanyakan informasi kamar dan survei lokasi.`
  );

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20 pt-6 sm:pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-teal-700 transition-colors flex items-center gap-1">
            <Home className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
          <span>/</span>
          <Link href="/properti" className="hover:text-teal-700 transition-colors">
            Properti
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold truncate max-w-xs">{property.name}</span>
        </div>

        {/* Property Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Terverifikasi SIKOS</span>
              </span>
              {property.city && (
                <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-teal-600" />
                  <span>{property.city}</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {property.name}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
              {property.address}{property.postal_code ? `, ${property.postal_code}` : ''}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end">
            <span className="text-xs font-medium text-slate-400">Rentang Harga Kamar</span>
            <PriceRangeDisplay minPrice={property.min_price} maxPrice={property.max_price} size="lg" />
          </div>
        </div>

        {/* Media Showcase: Photos & Virtual Tour Videos */}
        <MediaGallery
          media={property.media || []}
          propertyName={property.name}
        />

        {/* Main Content 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Details, Facilities & Rooms */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Metrics Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="block text-xs text-slate-400 font-medium">Total Kamar</span>
                <span className="text-xl font-bold text-slate-900 mt-0.5 block">
                  {property.total_rooms ?? 0} Unit
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-100">
                <span className="block text-xs text-teal-600 font-medium">Pengelola Resmi</span>
                <span className="text-sm font-bold text-teal-900 mt-1 block truncate">
                  {property.owner_name || siteSettings?.site_name || 'Anugrah Cikarang Group'}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="block text-xs text-slate-400 font-medium">Lokasi / Kota</span>
                <span className="text-sm font-bold text-slate-800 mt-1 block truncate">
                  {property.city || 'Indonesia'}
                </span>
              </div>
            </div>

            {/* Facilities Section */}
            {property.facilities && property.facilities.length > 0 && (
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  <h3 className="text-base font-bold text-slate-900">
                    Fasilitas Hunian
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.facilities.map((fac) => (
                    <div
                      key={fac.id}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{fac.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Rooms Section */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <DoorClosed className="w-5 h-5 text-teal-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      Daftar Pilihan Kamar
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pilihan seluruh unit kamar tersedia di properti ini dengan berbagai fasilitas dan kenyamanan.
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200 self-start sm:self-auto">
                  {filteredRooms.length} dari {allRooms.length} Unit
                </span>
              </div>

              {allRooms.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-xs">
                  <div className="relative sm:col-span-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Cari berdasarkan no. pintu atau nama kamar (mis. P01, 101)..."
                      value={roomSearch}
                      onChange={(e) => setRoomSearch(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
                    />
                  </div>
                  <select
                    value={roomTypeFilter}
                    onChange={(e) => setRoomTypeFilter(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
                  >
                    <option value="all">Semua Tipe Kamar</option>
                    <option value="standar">Standar</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="vip">VIP Eksekutif</option>
                    <option value="paviliun">Paviliun Suite</option>
                  </select>
                </div>
              )}

              {allRooms.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
                  <DoorClosed className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    Belum ada data unit kamar tersedia yang terdaftar di properti ini.
                  </p>
                  <p className="text-xs text-slate-500">
                    Silakan hubungi pengelola untuk menanyakan informasi ketersediaan atau jadwal survei.
                  </p>
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
                  <DoorClosed className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    Tidak ada unit pintu yang cocok dengan pencarian &quot;{roomSearch}&quot;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRoomSearch('');
                      setRoomTypeFilter('all');
                    }}
                    className="mt-1 px-4 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 transition cursor-pointer"
                  >
                    Reset Pencarian Pintu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {filteredRooms.map((room) => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      onBook={(selected) => setSelectedRoom(selected)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Google Maps Embed Section */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                Peta & Petunjuk Arah
              </h3>
              <GoogleMapsEmbed
                url={property.google_maps_url}
                latitude={property.latitude}
                longitude={property.longitude}
                address={property.address}
                city={property.city}
                propertyName={property.name}
              />
            </div>
          </div>

          {/* Right Column: Sticky Booking & Contact Card */}
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-lg space-y-6">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-0.5">
                  Mulai Dari
                </span>
                <PriceRangeDisplay
                  minPrice={property.min_price}
                  maxPrice={property.max_price}
                  size="lg"
                  showPrefix={false}
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Kamar Tersedia:</span>
                  <span className="font-semibold text-slate-800">
                    {allRooms.length} Kamar
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Kota / Wilayah:</span>
                  <span className="font-semibold text-slate-800">{property.city || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Kontak Pengelola:</span>
                  <span className="font-semibold text-slate-800">{rawContactPhone || '-'}</span>
                </div>
              </div>

              {waNumber && (
                <a
                  href={`https://wa.me/${waNumber}?text=${waText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm text-center block shadow-lg hover:shadow-xl transition-all"
                >
                  Tanya Pengelola via WhatsApp
                </a>
              )}

              {property.tiktok_url && (
                <a
                  href={property.tiktok_url}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm text-center flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>🎵</span>
                  <span>Lihat Video Tur di TikTok</span>
                </a>
              )}

              {/* Security & Comfort Assurances */}
              <div className="pt-4 border-t border-slate-100 space-y-2">
                {(propertyAssurances.length > 0
                  ? propertyAssurances
                  : [
                      'Survei lokasi langsung didampingi penjaga kos',
                      'Perjanjian sewa digital sah & transparan',
                      'Pembayaran aman dengan multi-metode',
                    ]
                ).map((text, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[11px] text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal Form */}
      {selectedRoom && (
        <BookingModalForm
          room={selectedRoom}
          isOpen={!!selectedRoom}
          onClose={() => setSelectedRoom(null)}
          onSuccess={() => {
            refreshPropertyDetail();
          }}
        />
      )}
    </div>
  );
}
