'use client';

import React, { createContext, useContext } from 'react';
import type { SiteSettings } from '@/lib/types';

const SiteSettingsContext = createContext<SiteSettings | null>(null);

interface SiteSettingsProviderProps {
  initialSettings: SiteSettings | null;
  children: React.ReactNode;
}

export const SiteSettingsProvider: React.FC<SiteSettingsProviderProps> = ({
  initialSettings,
  children,
}) => {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export function useSiteSettings(): SiteSettings | null {
  return useContext(SiteSettingsContext);
}
