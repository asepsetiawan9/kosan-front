'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Receipt,
  CreditCard,
  CalendarClock,
  Building2,
  TrendingUp,
} from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { Payment } from '@/lib/types';
import { PaginationMeta } from '@/components/ui/PaginationBar';
import { InvoicesPanel } from '@/components/admin/InvoicesPanel';
import { PaymentsPanel } from '@/components/admin/PaymentsPanel';
import { PromisesPanel } from '@/components/admin/PromisesPanel';
import { ReportsPanel } from '@/components/admin/ReportsPanel';
import { ReportExportType } from '@/components/admin/ReportExportDropdown';

export type FinanceHubTab =
  | 'invoices'
  | 'payments'
  | 'promises'
  | 'properties-report'
  | 'finance-reports';

interface FinanceBillingHubProps {
  initialTab: FinanceHubTab;
  initialFinanceView?: Exclude<ReportExportType, 'properties'>;
}

const TAB_ROUTES: Record<FinanceHubTab, string> = {
  invoices: '/dashboard/invoices',
  payments: '/dashboard/payments',
  promises: '/dashboard/invoices/promises',
  'properties-report': '/dashboard/reports',
  'finance-reports': '/dashboard/reports?view=cashflow',
};

export const FinanceBillingHub: React.FC<FinanceBillingHubProps> = ({
  initialTab,
  initialFinanceView = 'cashflow',
}) => {
  const [tabState, setTabState] = useState<{ base: FinanceHubTab; current: FinanceHubTab }>({
    base: initialTab,
    current: initialTab,
  });

  const activeTab = tabState.base === initialTab ? tabState.current : initialTab;

  const { data: pendingMeta } = useQuery<{ data: Payment[]; meta?: PaginationMeta }>({
    queryKey: ['payments-pending-count'],
    queryFn: () => apiRequest<{ data: Payment[]; meta?: PaginationMeta }>('admin/payments?status=pending&per_page=1'),
  });

  const pendingPaymentsCount = pendingMeta?.meta?.total ?? 0;

  const handleTabClick = (nextTab: FinanceHubTab) => {
    setTabState({ base: initialTab, current: nextTab });
    if (typeof window !== 'undefined') {
      const targetUrl = TAB_ROUTES[nextTab];
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.replaceState(null, '', targetUrl);
      }
    }
  };

  const tabs: Array<{
    id: FinanceHubTab;
    label: string;
    icon: React.ElementType;
    badge?: number;
  }> = [
    { id: 'invoices', label: 'Daftar Tagihan', icon: Receipt },
    { id: 'payments', label: 'Riwayat Pembayaran', icon: CreditCard, badge: pendingPaymentsCount },
    { id: 'promises', label: 'Janji Bayar', icon: CalendarClock },
    { id: 'properties-report', label: 'Laporan Kosan', icon: Building2 },
    { id: 'finance-reports', label: 'Laporan Keuangan', icon: TrendingUp },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Unified Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Tagihan, Pembayaran &amp; Laporan Kosan
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Kelola tagihan sewa, verifikasi bukti pembayaran, janji bayar, laporan per kosan/pintu, dan keuangan secara terpadu.
        </p>
      </div>

      {/* Unified Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-amber-400 text-slate-900' : 'bg-amber-500 text-white'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Panel */}
      {activeTab === 'invoices' && <InvoicesPanel />}
      {activeTab === 'payments' && <PaymentsPanel />}
      {activeTab === 'promises' && <PromisesPanel />}
      {activeTab === 'properties-report' && <ReportsPanel mode="kosan" />}
      {activeTab === 'finance-reports' && (
        <ReportsPanel mode="finance" initialFinanceView={initialFinanceView} />
      )}
    </div>
  );
};
