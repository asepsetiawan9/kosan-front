'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FinanceBillingHub } from '@/components/admin/FinanceBillingHub';
import { ReportExportType } from '@/components/admin/ReportExportDropdown';

const FINANCE_VIEWS: Array<Exclude<ReportExportType, 'properties'>> = [
  'cashflow',
  'owners',
  'uncollected',
  'collected',
];

function ReportsPageContent() {
  const searchParams = useSearchParams();
  const viewParam = searchParams.get('view');

  const matchedFinanceView = FINANCE_VIEWS.find((v) => v === viewParam);

  return (
    <FinanceBillingHub
      initialTab={matchedFinanceView ? 'finance-reports' : 'properties-report'}
      initialFinanceView={matchedFinanceView || 'cashflow'}
    />
  );
}

export default function FinancialReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-16 text-center text-sm text-slate-400">
          Memuat halaman tagihan dan laporan kosan...
        </div>
      }
    >
      <ReportsPageContent />
    </Suspense>
  );
}
