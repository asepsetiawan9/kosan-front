import React from 'react';
import { Navbar } from '@/components/public/Navbar';
import { Footer } from '@/components/public/Footer';
import { SiteSettingsProvider } from '@/components/public/SiteSettingsProvider';
import { getBackendApiUrl } from '@/lib/server-api';
import type { SiteSettings } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function fetchInitialSiteSettings(): Promise<SiteSettings | null> {
  try {
    const res = await fetch(`${getBackendApiUrl()}/api/public/site-settings`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as SiteSettings) || null;
  } catch {
    return null;
  }
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await fetchInitialSiteSettings();

  return (
    <SiteSettingsProvider initialSettings={settings}>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </div>
    </SiteSettingsProvider>
  );
}
