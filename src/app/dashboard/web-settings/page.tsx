'use client';

import React, { useEffect, useState } from 'react';
import { Globe, Save, CheckCircle2, AlertCircle, ExternalLink, Megaphone, Phone, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SiteSettings } from '@/lib/types';

export default function WebSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    site_name: 'KosanKu',
    site_tagline: '',
    hero_title: '',
    hero_subtitle: '',
    contact_phone: '',
    contact_whatsapp: '',
    contact_email: '',
    contact_address: '',
    social_tiktok: '',
    social_instagram: '',
    announcement_banner: '',
    announcement_active: false,
    footer_copyright: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const res = await fetch('/api/proxy/admin/site-settings');
        const json = await res.json();
        if (res.ok && json.data) {
          setSettings(json.data);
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
      setSettings(json.data);
      setStatusMessage({ type: 'success', text: 'Pengaturan Portal Web & Link TikTok berhasil diperbarui!' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan pengaturan.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Globe className="w-6 h-6 text-teal-700" />
            <span>Portal Pengelola Web (CMS)</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola tampilan halaman depan publik, informasi kontak, pengumuman promo, serta tautan resmi TikTok & Instagram.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition self-start sm:self-auto"
        >
          <span>Lihat Web Publik</span>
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
        <Card className="p-8 text-center text-sm text-slate-400">Memuat pengaturan portal web...</Card>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Identitas & Hero Beranda */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Identitas Situs & Hero Beranda
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nama Brand / Portal Web"
                value={settings.site_name}
                onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                placeholder="KosanKu"
              />
              <Input
                label="Tagline Singkat"
                value={settings.site_tagline}
                onChange={(e) => setSettings({ ...settings, site_tagline: e.target.value })}
                placeholder="Sistem Informasi Manajemen Hunian & Kos-kosan Modern"
              />
            </div>

            <Input
              label="Judul Utama Hero (Halaman Depan)"
              value={settings.hero_title}
              onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
              placeholder="Temukan Hunian Nyaman & Modern Impian Anda"
            />

            <div>
              <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
                Sub-judul Hero (Deskripsi Halaman Depan)
              </label>
              <textarea
                rows={2}
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600"
                placeholder="Pilihan kos eksklusif dengan fasilitas lengkap..."
              />
            </div>
          </Card>

          {/* 2. Link TikTok & Sosial Media */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Globe className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Integrasi Link TikTok & Sosial Media Resmi
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Link Akun / Video TikTok Utama"
                value={settings.social_tiktok}
                onChange={(e) => setSettings({ ...settings, social_tiktok: e.target.value })}
                placeholder="https://www.tiktok.com/@kosanku.official"
              />
              <Input
                label="Link Instagram Resmi"
                value={settings.social_instagram}
                onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                placeholder="https://www.instagram.com/kosanku.official"
              />
            </div>
            <p className="text-xs text-slate-500">
              Catatan: Anda juga dapat menambahkan link video tur TikTok spesifik per gedung kosan melalui menu{' '}
              <strong>Master Properti → Edit Properti</strong>.
            </p>
          </Card>

          {/* 3. Banner Pengumuman / Promo */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-600" />
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Banner Pengumuman / Promo Atas
                </h2>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={settings.announcement_active}
                  onChange={(e) => setSettings({ ...settings, announcement_active: e.target.checked })}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Tampilkan Banner di Web Publik</span>
              </label>
            </div>

            <Input
              label="Teks Pengumuman / Promo"
              value={settings.announcement_banner}
              onChange={(e) => setSettings({ ...settings, announcement_banner: e.target.value })}
              placeholder="Contoh: Promo Spesial Mahasiswa Baru! Diskon Rp 150.000 untuk sewa 6 bulan."
            />
          </Card>

          {/* 4. Kontak & Footer */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Phone className="w-4 h-4 text-teal-600" />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Kontak Pengelola & Hak Cipta Footer
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nomor Telepon / Tampilan WA"
                value={settings.contact_phone}
                onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                placeholder="+62 812-3456-7890"
              />
              <Input
                label="Nomor WhatsApp (Format 628...)"
                value={settings.contact_whatsapp}
                onChange={(e) => setSettings({ ...settings, contact_whatsapp: e.target.value })}
                placeholder="6281234567890"
              />
              <Input
                label="Email Resmi"
                type="email"
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                placeholder="admin@kosanku.id"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Alamat Kantor / Pusat Layanan"
                value={settings.contact_address}
                onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
                placeholder="Jl. Sudirman No. 123, Jakarta"
              />
              <Input
                label="Teks Copyright Footer"
                value={settings.footer_copyright}
                onChange={(e) => setSettings({ ...settings, footer_copyright: e.target.value })}
                placeholder="© 2026 KosanKu. Hak Cipta Dilindungi."
              />
            </div>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              isLoading={isSaving}
              className="gradient-emerald-glow shadow-emerald-glow px-6 py-2.5 cursor-pointer flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Pengaturan Portal Web</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

