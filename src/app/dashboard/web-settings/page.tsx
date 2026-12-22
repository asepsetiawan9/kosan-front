'use client';

import React, { useEffect, useState } from 'react';
import {
  Globe,
  Save,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Megaphone,
  Phone,
  Sparkles,
  Building2,
  Trash2,
  Plus,
  Tv,
  Share2,
  UploadCloud,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { resolveStorageUrl } from '@/lib/api';
import { SiteSettings, FeatureItem, HeroStatItem } from '@/lib/types';

const ICON_OPTIONS = [
  { value: 'wifi', label: 'WiFi' },
  { value: 'shield', label: 'Keamanan / Shield' },
  { value: 'wind', label: 'AC / Ventilasi' },
  { value: 'coffee', label: 'Dapur / Kopi' },
  { value: 'car', label: 'Parkir Kendaraan' },
  { value: 'bed', label: 'Tempat Tidur' },
  { value: 'bath', label: 'Kamar Mandi' },
  { value: 'tv', label: 'Smart TV' },
  { value: 'key', label: 'Kunci / Akses Pintu' },
  { value: 'sparkles', label: 'Sparkles / Kebersihan' },
  { value: 'map-pin', label: 'Lokasi Strategis' },
  { value: 'utensils', label: 'Alat Masak' },
  { value: 'shirt', label: 'Laundry' },
  { value: 'zap', label: 'Listrik / Genset' },
  { value: 'droplets', label: 'Air Bersih' },
  { value: 'camera', label: 'CCTV' },
  { value: 'building', label: 'Gedung' },
  { value: 'heart', label: 'Pelayanan Ramah' },
  { value: 'clock', label: 'Akses 24 Jam' },
  { value: 'users', label: 'Komunitas' },
];

export default function WebSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    site_name: 'KosanKu',
    site_tagline: '',
    brand_subtitle: 'ANUGRAH GROUP CIKARANG',
    site_logo: '',
    meta_title: '',
    meta_description: '',
    hero_badge: 'Sistem Sewa Digital Modern & Transparan',
    hero_title: 'Temukan Kos Nyaman,',
    hero_highlight: 'Hunian Idaman Anda.',
    hero_subtitle: '',
    hero_image: '',
    hero_cta_primary: 'Jelajahi Pilihan Properti',
    hero_cta_secondary: 'Fasilitas Unggulan',
    hero_stats: [
      { value: '100%', label: 'Bebas Calo / Agen' },
      { value: '24 Jam', label: 'Layanan Tanggap' },
      { value: 'Resmi', label: 'Kontrak Sewa Digital' },
    ],
    hero_card_active: true,
    hero_card_label: 'Paling Favorit',
    hero_card_title: 'Deluxe King Comfort',
    hero_card_desc: 'AC • Kasur Queen • WiFi 100 Mbps',
    hero_card_price: 'Rp 1,75 Jt',
    properties_badge: 'Gedung & Lokasi',
    properties_title: 'Pilihan Properti Hunian Kami',
    properties_subtitle: 'Temukan kosan strategis di lokasi idaman Anda dengan fasilitas unggulan dan suasana kondusif.',
    video_badge: 'Virtual Tour Interaktif',
    video_title: 'Rasakan Suasana Hunian Sebelum Berkunjung',
    video_subtitle: 'Lihat langsung tata ruang kamar, area komunal, lorong, dan fasilitas pendukung melalui video tur beresolusi tinggi kami.',
    features_badge: 'Kenyamanan Utama',
    features_title: 'Fasilitas Terbaik untuk Pengalaman Tinggal Maksimal',
    features_subtitle: 'Setiap aspek hunian dirawat secara profesional agar Anda merasa betah layaknya di rumah sendiri.',
    features: [
      { icon: 'wifi', title: 'High-Speed Wi-Fi', desc: 'Internet fiber optic cepat & stabil untuk bekerja (WFH) dan hiburan tanpa kendala.' },
      { icon: 'shield', title: 'Keamanan 24/7 & CCTV', desc: 'Akses lingkungan terjamin dengan pengawasan CCTV berkala dan gerbang aman.' },
      { icon: 'wind', title: 'Full AC & Sirkulasi Segar', desc: 'Setiap unit dilengkapi pendingin ruangan hemat energi dan ventilasi asri.' },
      { icon: 'coffee', title: 'Dapur & Ruang Santai', desc: 'Fasilitas dapur bersama bersih, dispenser air minum, dan area komunal yang nyaman.' },
    ],
    complaint_section_active: true,
    contact_badge: 'Lokasi Sangat Strategis',
    contact_title: 'Punya Pertanyaan atau Ingin Survei Kamar?',
    contact_subtitle: 'Pengelola kami siap membantu menjawab pertanyaan seputar ketersediaan kamar, survei lokasi langsung, atau tata tertib kos.',
    contact_cta_label: 'Chat WhatsApp Pengelola',
    property_assurances: [
      'Survei lokasi langsung didampingi penjaga kos',
      'Perjanjian sewa digital sah & transparan',
      'Pembayaran aman dengan multi-metode',
    ],
    contact_phone: '',
    contact_whatsapp: '',
    contact_wa_message: 'Halo Pengelola KosanKu, saya tertarik dengan informasi kamar kos.',
    billing_bank_name: 'BCA',
    billing_bank_account_number: '',
    billing_bank_account_holder: 'Pengelola Kos',
    contact_email: '',
    contact_address: '',
    social_tiktok: '',
    social_instagram: '',
    social_facebook: '',
    social_youtube: '',
    announcement_banner: '',
    announcement_active: false,
    footer_description: '',
    footer_trust_text: 'Penyewaan Aman & Terverifikasi Langsung oleh Pemilik',
    footer_copyright: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/proxy/admin/site-settings');
        const json = await res.json();
        if (res.ok && json.data) {
          setSettings((prev) => ({ ...prev, ...json.data }));
        }
      } catch {
        setStatusMessage({ type: 'error', text: 'Gagal memuat pengaturan portal web.' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/proxy/admin/site-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Gagal menyimpan pengaturan.');
      }
      setSettings((prev) => ({ ...prev, ...json.data }));
      setStatusMessage({ type: 'success', text: 'Seluruh konten Portal Web & CMS berhasil diperbarui!' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan pengaturan.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (key: 'site_logo' | 'hero_image', file: File) => {
    setUploadingKey(key);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`/api/proxy/admin/site-settings/images/${key}`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Gagal mengunggah gambar.');
      }
      setSettings((prev) => ({ ...prev, ...json.data }));
      setStatusMessage({ type: 'success', text: `Gambar ${key === 'site_logo' ? 'Logo Situs' : 'Hero Banner'} berhasil diperbarui!` });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunggah berkas gambar.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDeleteImage = async (key: 'site_logo' | 'hero_image') => {
    setUploadingKey(key);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/proxy/admin/site-settings/images/${key}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Gagal menghapus gambar.');
      }
      setSettings((prev) => ({ ...prev, ...json.data }));
      setStatusMessage({ type: 'success', text: `Gambar ${key === 'site_logo' ? 'Logo Situs' : 'Hero Banner'} dikembalikan ke default.` });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus gambar.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  // List Item Handlers: Features
  const addFeature = () => {
    const current = settings.features || [];
    if (current.length >= 8) return;
    setSettings({
      ...settings,
      features: [...current, { icon: 'sparkles', title: 'Fasilitas Baru', desc: 'Deskripsi fasilitas kenyamanan tinggal.' }],
    });
  };

  const updateFeature = (index: number, patch: Partial<FeatureItem>) => {
    const current = [...(settings.features || [])];
    current[index] = { ...current[index], ...patch };
    setSettings({ ...settings, features: current });
  };

  const removeFeature = (index: number) => {
    const current = [...(settings.features || [])];
    current.splice(index, 1);
    setSettings({ ...settings, features: current });
  };

  // List Item Handlers: Hero Stats
  const updateStat = (index: number, patch: Partial<HeroStatItem>) => {
    const current = [...(settings.hero_stats || [])];
    current[index] = { ...current[index], ...patch };
    setSettings({ ...settings, hero_stats: current });
  };

  // List Item Handlers: Property Assurances
  const updateAssurance = (index: number, value: string) => {
    const current = [...(settings.property_assurances || [])];
    current[index] = value;
    setSettings({ ...settings, property_assurances: current });
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Globe className="w-6 h-6 text-teal-700" />
            <span>CMS Portal Pengelola Web (Lengkap)</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola penuh seluruh elemen tampilan publik: teks branding, logo, banner hero, statistik, kartu fasilitas, promo, WhatsApp, hingga sosial media.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition self-start sm:self-auto cursor-pointer"
        >
          <span>Buka Web Publik</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-sm font-semibold ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {isLoading ? (
        <Card className="p-8 text-center text-sm text-slate-400">Memuat konfigurasi CMS portal web...</Card>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* ========================================================================= */}
          {/* SECTION 1: IDENTITAS SITUS, LOGO, & METADATA SEO */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Building2 className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                1. Identitas Brand, Logo, & SEO
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nama Brand Situs *"
                value={settings.site_name}
                onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                placeholder="KosanKu"
              />
              <Input
                label="Tagline Singkat"
                value={settings.site_tagline}
                onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })}
                placeholder="Sistem Informasi Manajemen Hunian Modern"
              />
              <Input
                label="Sub-judul Navbar"
                value={settings.brand_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, brand_subtitle: e.target.value })}
                placeholder="ANUGRAH GROUP CIKARANG"
              />
            </div>

            {/* Upload Logo Situs */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {settings.site_logo ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={resolveStorageUrl(settings.site_logo)}
                    alt="Logo Situs"
                    className="w-14 h-14 rounded-xl object-cover border border-slate-300 shadow-xs"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-teal-100 text-teal-800 font-bold flex items-center justify-center border border-teal-200">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-slate-800">Logo Resmi Situs</p>
                  <p className="text-[11px] text-slate-500">
                    PNG/JPG/WEBP maksimal 1 MB. Tampil di Navbar atas & Footer.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer flex items-center gap-1.5 shadow-2xs">
                  <UploadCloud className="w-3.5 h-3.5 text-teal-600" />
                  <span>{uploadingKey === 'site_logo' ? 'Mengunggah...' : 'Unggah Logo'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploadingKey === 'site_logo'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload('site_logo', file);
                    }}
                  />
                </label>
                {settings.site_logo && (
                  <button
                    type="button"
                    onClick={() => handleDeleteImage('site_logo')}
                    disabled={uploadingKey === 'site_logo'}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
                    title="Hapus Logo Kustom"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <Input
                label="Judul SEO Halaman (Meta Title)"
                value={settings.meta_title || ''}
                onChange={(e) => setSettings({ ...settings, meta_title: e.target.value })}
                placeholder="KosanKu — Hunian Kos Nyaman & Modern"
              />
              <Input
                label="Deskripsi SEO (Meta Description)"
                value={settings.meta_description || ''}
                onChange={(e) => setSettings({ ...settings, meta_description: e.target.value })}
                placeholder="Temukan kos nyaman dengan fasilitas lengkap dan proses sewa digital transparan."
              />
            </div>
          </Card>

          {/* ========================================================================= */}
          {/* SECTION 2: HERO BANNER & STATISTIK DEPAN */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                2. Banner Hero Utama (Halaman Depan)
              </h2>
            </div>

            <Input
              label="Teks Badge Hero (Pill Kecil)"
              value={settings.hero_badge || ''}
              onChange={(e) => setSettings({ ...settings, hero_badge: e.target.value })}
              placeholder="Sistem Sewa Digital Modern & Transparan"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Judul Baris 1 *"
                value={settings.hero_title}
                onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                placeholder="Temukan Kos Nyaman,"
              />
              <Input
                label="Judul Baris 2 (Warna Hijau Teal) *"
                value={settings.hero_highlight || ''}
                onChange={(e) => setSettings({ ...settings, hero_highlight: e.target.value })}
                placeholder="Hunian Idaman Anda."
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                Deskripsi / Paragraf Hero
              </label>
              <textarea
                rows={2}
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                placeholder="Hunian kos bersih, fasilitas komplit, dan lokasi strategis..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Label Tombol Utama (CTA 1)"
                value={settings.hero_cta_primary || ''}
                onChange={(e) => setSettings({ ...settings, hero_cta_primary: e.target.value })}
                placeholder="Jelajahi Pilihan Properti"
              />
              <Input
                label="Label Tombol Sekunder (CTA 2)"
                value={settings.hero_cta_secondary || ''}
                onChange={(e) => setSettings({ ...settings, hero_cta_secondary: e.target.value })}
                placeholder="Fasilitas Unggulan"
              />
            </div>

            {/* Upload Foto Hero Banner */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {settings.hero_image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={resolveStorageUrl(settings.hero_image)}
                    alt="Hero Banner"
                    className="w-20 h-14 rounded-xl object-cover border border-slate-300 shadow-xs"
                  />
                ) : (
                  <div className="w-20 h-14 rounded-xl bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs">
                    Foto Default
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-slate-800">Foto Ilustrasi Hero Banner</p>
                  <p className="text-[11px] text-slate-500">
                    JPG/PNG/WEBP hingga 4 MB. Foto ruangan/kamar terbaik untuk memikat calon penghuni.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition cursor-pointer flex items-center gap-1.5 shadow-2xs">
                  <UploadCloud className="w-3.5 h-3.5 text-teal-600" />
                  <span>{uploadingKey === 'hero_image' ? 'Mengunggah...' : 'Ganti Foto Hero'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    disabled={uploadingKey === 'hero_image'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload('hero_image', file);
                    }}
                  />
                </label>
                {settings.hero_image && (
                  <button
                    type="button"
                    onClick={() => handleDeleteImage('hero_image')}
                    disabled={uploadingKey === 'hero_image'}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-rose-200 transition cursor-pointer"
                    title="Gunakan Foto Bawaan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Statistik Kepercayaan Hero */}
            <div className="pt-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                Statistik Kepercayaan Bawah Hero (3-4 Kolom)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(settings.hero_stats || []).map((stat, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                    <Input
                      label={`Angka / Nilai #${idx + 1}`}
                      value={stat.value}
                      onChange={(e) => updateStat(idx, { value: e.target.value })}
                      placeholder="Contoh: 100%"
                    />
                    <Input
                      label={`Label #${idx + 1}`}
                      value={stat.label}
                      onChange={(e) => updateStat(idx, { label: e.target.value })}
                      placeholder="Contoh: Bebas Calo"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Kartu Floating Promo di atas Foto Hero */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Kartu Mengambang Promo Favorit (Glassmorphic)
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={settings.hero_card_active ?? true}
                    onChange={(e) => setSettings({ ...settings, hero_card_active: e.target.checked })}
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>Tampilkan Kartu</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <Input
                  label="Label Badge"
                  value={settings.hero_card_label || ''}
                  onChange={(e) => setSettings({ ...settings, hero_card_label: e.target.value })}
                  placeholder="Paling Favorit"
                />
                <Input
                  label="Nama Tipe Kamar"
                  value={settings.hero_card_title || ''}
                  onChange={(e) => setSettings({ ...settings, hero_card_title: e.target.value })}
                  placeholder="Deluxe King Comfort"
                />
                <Input
                  label="Fasilitas Ringkas"
                  value={settings.hero_card_desc || ''}
                  onChange={(e) => setSettings({ ...settings, hero_card_desc: e.target.value })}
                  placeholder="AC • WiFi • Kasur Queen"
                />
                <Input
                  label="Teks Harga Mulai"
                  value={settings.hero_card_price || ''}
                  onChange={(e) => setSettings({ ...settings, hero_card_price: e.target.value })}
                  placeholder="Rp 1,75 Jt"
                />
              </div>
            </div>
          </Card>

          {/* ========================================================================= */}
          {/* SECTION 3: KONTEN FASILITAS UNGGULAN & SECTION BERANDA */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-teal-600" />
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  3. Section Beranda & Fasilitas Unggulan
                </h2>
              </div>
              <button
                type="button"
                onClick={addFeature}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Fasilitas</span>
              </button>
            </div>

            {/* Section Properti, Virtual Tour Video & Layanan Aduan */}
            <div className="space-y-4 pb-3 border-b border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Badge Section Properti"
                  value={settings.properties_badge || ''}
                  onChange={(e) => setSettings({ ...settings, properties_badge: e.target.value })}
                  placeholder="Gedung & Lokasi"
                />
                <Input
                  label="Judul Section Properti"
                  value={settings.properties_title || ''}
                  onChange={(e) => setSettings({ ...settings, properties_title: e.target.value })}
                  placeholder="Pilihan Properti Hunian Kami"
                />
                <Input
                  label="Sub-judul Section Properti"
                  value={settings.properties_subtitle || ''}
                  onChange={(e) => setSettings({ ...settings, properties_subtitle: e.target.value })}
                  placeholder="Temukan kosan strategis di lokasi idaman Anda..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Badge Section Video Virtual Tour"
                  value={settings.video_badge || ''}
                  onChange={(e) => setSettings({ ...settings, video_badge: e.target.value })}
                  placeholder="Virtual Tour Interaktif"
                />
                <Input
                  label="Judul Section Video"
                  value={settings.video_title || ''}
                  onChange={(e) => setSettings({ ...settings, video_title: e.target.value })}
                  placeholder="Rasakan Suasana Hunian Sebelum Berkunjung"
                />
                <Input
                  label="Sub-judul Section Video"
                  value={settings.video_subtitle || ''}
                  onChange={(e) => setSettings({ ...settings, video_subtitle: e.target.value })}
                  placeholder="Lihat langsung tata ruang kamar dan fasilitas..."
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Section Layanan Aduan Publik di Beranda
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tampilkan formulir pengaduan langsung tanpa login pada halaman depan.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={settings.complaint_section_active ?? true}
                    onChange={(e) =>
                      setSettings({ ...settings, complaint_section_active: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span>Aktifkan Section Aduan</span>
                </label>
              </div>
            </div>

            {/* Judul Section Fasilitas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Badge Section Fasilitas"
                value={settings.features_badge || ''}
                onChange={(e) => setSettings({ ...settings, features_badge: e.target.value })}
                placeholder="Kenyamanan Utama"
              />
              <Input
                label="Judul Utama Section Fasilitas"
                value={settings.features_title || ''}
                onChange={(e) => setSettings({ ...settings, features_title: e.target.value })}
                placeholder="Fasilitas Terbaik untuk Pengalaman Tinggal Maksimal"
              />
              <Input
                label="Sub-judul Section Fasilitas"
                value={settings.features_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, features_subtitle: e.target.value })}
                placeholder="Setiap aspek hunian dirawat secara profesional..."
              />
            </div>

            {/* List Kartu Fasilitas */}
            <div className="space-y-3 pt-2">
              {(settings.features || []).map((feat, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <div className="sm:col-span-3">
                    <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Ikon</label>
                    <select
                      value={feat.icon}
                      onChange={(e) => updateFeature(idx, { icon: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Judul Fasilitas</label>
                    <input
                      type="text"
                      value={feat.title}
                      onChange={(e) => updateFeature(idx, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                      placeholder="Nama fasilitas..."
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label className="text-[11px] font-semibold text-slate-600 mb-1 block">Deskripsi Singkat</label>
                    <input
                      type="text"
                      value={feat.desc}
                      onChange={(e) => updateFeature(idx, { desc: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                      placeholder="Penjelasan keunggulan fasilitas..."
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end pt-3 sm:pt-4">
                    <button
                      type="button"
                      onClick={() => removeFeature(idx)}
                      disabled={(settings.features || []).length <= 1}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Hapus Fasilitas Ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Poin Jaminan Properti */}
            <div className="pt-4 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                Poin Jaminan di Detail Properti (Checklist Kanan Bawah)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(settings.property_assurances || []).map((assur, idx) => (
                  <Input
                    key={idx}
                    label={`Poin Jaminan #${idx + 1}`}
                    value={assur}
                    onChange={(e) => updateAssurance(idx, e.target.value)}
                    placeholder="Contoh: Survei didampingi penjaga"
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* ========================================================================= */}
          {/* SECTION 4: LINK TIKTOK & INTEGRASI MEDIA SOSIAL */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Share2 className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                4. Integrasi Link TikTok & Media Sosial Resmi
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Tautan Akun / Profil TikTok Resmi"
                value={settings.social_tiktok}
                onChange={(e) => setSettings({ ...settings, social_tiktok: e.target.value })}
                placeholder="https://www.tiktok.com/@kosanku.official"
              />
              <Input
                label="Tautan Instagram Resmi"
                value={settings.social_instagram}
                onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                placeholder="https://www.instagram.com/kosanku.official"
              />
              <Input
                label="Tautan Halaman Facebook (Opsional)"
                value={settings.social_facebook || ''}
                onChange={(e) => setSettings({ ...settings, social_facebook: e.target.value })}
                placeholder="https://facebook.com/kosanku.official"
              />
              <Input
                label="Tautan Channel YouTube (Opsional)"
                value={settings.social_youtube || ''}
                onChange={(e) => setSettings({ ...settings, social_youtube: e.target.value })}
                placeholder="https://youtube.com/@kosanku"
              />
            </div>
          </Card>

          {/* ========================================================================= */}
          {/* SECTION 5: BANNER PROMO & PENGUMUMAN ATAS */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  5. Banner Pengumuman & Promo Paling Atas
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={settings.announcement_active}
                  onChange={(e) => setSettings({ ...settings, announcement_active: e.target.checked })}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Aktifkan Banner di Seluruh Halaman Publik</span>
              </label>
            </div>

            <Input
              label="Teks Pesan Promo / Pengumuman"
              value={settings.announcement_banner}
              onChange={(e) => setSettings({ ...settings, announcement_banner: e.target.value })}
              placeholder="Contoh: Promo Spesial Mahasiswa Baru! Potongan sewa Rp 150.000 untuk pembayaran 6 bulan."
            />
          </Card>

          {/* ========================================================================= */}
          {/* SECTION 6: KONTAK PENGELOLA, WHATSAPP, & FOOTER */}
          {/* ========================================================================= */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Phone className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                6. Kontak WhatsApp, Email, & Hak Cipta Footer
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nomor Tampilan Telepon"
                value={settings.contact_phone}
                onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                placeholder="0812-3456-7890"
              />
              <Input
                label="Nomor WhatsApp Resmi (Format: 628...)"
                value={settings.contact_whatsapp}
                onChange={(e) => setSettings({ ...settings, contact_whatsapp: e.target.value })}
                placeholder="6281234567890"
              />
              <Input
                label="Alamat Email Pengelola"
                type="email"
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                placeholder="admin@kosanku.id"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Badge Banner Kontak Bawah"
                value={settings.contact_badge || ''}
                onChange={(e) => setSettings({ ...settings, contact_badge: e.target.value })}
                placeholder="Lokasi Sangat Strategis"
              />
              <Input
                label="Judul Banner Kontak Bawah"
                value={settings.contact_title || ''}
                onChange={(e) => setSettings({ ...settings, contact_title: e.target.value })}
                placeholder="Punya Pertanyaan atau Ingin Survei Kamar?"
              />
              <Input
                label="Sub-judul Banner Kontak Bawah"
                value={settings.contact_subtitle || ''}
                onChange={(e) => setSettings({ ...settings, contact_subtitle: e.target.value })}
                placeholder="Pengelola kami siap membantu menjawab pertanyaan..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Template Pesan Otomatis Klik WhatsApp"
                value={settings.contact_wa_message || ''}
                onChange={(e) => setSettings({ ...settings, contact_wa_message: e.target.value })}
                placeholder="Halo Pengelola, saya tertarik dengan info kamar kos."
              />
              <Input
                label="Label Tombol WhatsApp Bawah"
                value={settings.contact_cta_label || ''}
                onChange={(e) => setSettings({ ...settings, contact_cta_label: e.target.value })}
                placeholder="Chat WhatsApp Pengelola"
              />
            </div>

            {/* Rekening Pembayaran & Penagihan Default */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div>
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Rekening Pembayaran &amp; Penagihan Default
                </p>
                <p className="text-[11px] text-slate-500">
                  Digunakan sebagai fallback pada tagihan transfer manual dan placeholder {'{{no_rekening}}'}.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Nama Bank Default"
                  value={settings.billing_bank_name || ''}
                  onChange={(e) => setSettings({ ...settings, billing_bank_name: e.target.value })}
                  placeholder="BCA / Mandiri / BRI"
                />
                <Input
                  label="Nomor Rekening Default"
                  value={settings.billing_bank_account_number || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, billing_bank_account_number: e.target.value })
                  }
                  placeholder="1234567890"
                />
                <Input
                  label="Atas Nama Rekening Default"
                  value={settings.billing_bank_account_holder || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, billing_bank_account_holder: e.target.value })
                  }
                  placeholder="Pengelola Kos"
                />
              </div>
            </div>

            <Input
              label="Alamat Lengkap Kantor / Pusat Informasi"
              value={settings.contact_address}
              onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
              placeholder="Jl. Sudirman No. 123, Jakarta Selatan"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <Input
                label="Teks Kepercayaan Footer"
                value={settings.footer_trust_text || ''}
                onChange={(e) => setSettings({ ...settings, footer_trust_text: e.target.value })}
                placeholder="Penyewaan Aman & Terverifikasi Langsung oleh Pemilik"
              />
              <Input
                label="Teks Hak Cipta Footer"
                value={settings.footer_copyright}
                onChange={(e) => setSettings({ ...settings, footer_copyright: e.target.value })}
                placeholder="© 2026 KosanKu. Hak Cipta Dilindungi."
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                Deskripsi Profil Perusahaan di Footer
              </label>
              <textarea
                rows={2}
                value={settings.footer_description || ''}
                onChange={(e) => setSettings({ ...settings, footer_description: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                placeholder="Hunian kos dan kontrakan modern dengan fasilitas lengkap..."
              />
            </div>
          </Card>

          {/* Tombol Simpan Floating / Bawah */}
          <div className="flex items-center justify-end gap-3 sticky bottom-4 z-20 bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-lg">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Perubahan akan langsung terlihat di seluruh halaman web publik dan portal.
            </span>
            <Button
              type="submit"
              isLoading={isSaving}
              className="gradient-emerald-glow shadow-emerald-glow px-6 py-2.5 cursor-pointer flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Seluruh Pengaturan Portal</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
