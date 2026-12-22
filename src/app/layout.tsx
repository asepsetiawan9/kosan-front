import type { Metadata } from 'next';
import './globals.css';
import QueryProvider from '@/components/providers/QueryProvider';
import { getBackendApiUrl } from '@/lib/server-api';

const DEFAULT_META_TITLE =
  'Anugrah Group Cikarang — Sistem Manajemen Kos & Kontrakan Modern';
const DEFAULT_META_DESCRIPTION =
  'Aplikasi pengelolaan kamar kos, hunian sewa, tagihan otomatis, dan pendaftaran penyewa modern berstandar perhotelan.';

export async function generateMetadata(): Promise<Metadata> {
  try {
    const res = await fetch(`${getBackendApiUrl()}/api/public/site-settings`, {
      next: { revalidate: 30 },
    });
    if (res.ok) {
      const json = await res.json();
      const data = json?.data;
      return {
        title: data?.meta_title || data?.site_name || DEFAULT_META_TITLE,
        description:
          data?.meta_description ||
          data?.site_tagline ||
          DEFAULT_META_DESCRIPTION,
      };
    }
  } catch {
    // Fallback jika backend belum tersedia saat build atau request gagal
  }

  return {
    title: DEFAULT_META_TITLE,
    description: DEFAULT_META_DESCRIPTION,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-800 antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
