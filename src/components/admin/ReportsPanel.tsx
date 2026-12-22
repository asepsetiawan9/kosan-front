'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  FinancialSummary,
  PropertiesReportData,
  OwnersReportData,
  UncollectedReportData,
  CollectedReportData,
  Owner,
  Property,
} from '@/lib/types';
import FinancialCharts from '@/components/admin/FinancialCharts';
import ReportExportDropdown, { ReportExportType } from '@/components/admin/ReportExportDropdown';
import {
  TrendingUp,
  AlertTriangle,
  Building2,
  RefreshCw,
  Wallet,
  Clock,
  PieChart,
  CheckCircle2,
  UserCheck,
  Landmark,
  ExternalLink,
  Search,
  ChevronDown,
  ChevronUp,
  DoorClosed,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PaginationBar } from '@/components/ui/PaginationBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatRupiah } from '@/lib/api';

const MONTHS = [
  { value: 0, label: 'Semua Bulan (1 Tahun)' },
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

const YEARS = [2024, 2025, 2026, 2027];

interface ReportsPanelProps {
  mode: 'kosan' | 'finance';
  initialFinanceView?: Exclude<ReportExportType, 'properties'>;
}

export const ReportsPanel: React.FC<ReportsPanelProps> = ({
  mode,
  initialFinanceView = 'cashflow',
}) => {
  const [initialNow] = useState(() => new Date());
  const [subTabState, setSubTabState] = useState<{
    base: Exclude<ReportExportType, 'properties'>;
    current: Exclude<ReportExportType, 'properties'>;
  }>({
    base: initialFinanceView,
    current: initialFinanceView,
  });

  const financeSubTab =
    subTabState.base === initialFinanceView ? subTabState.current : initialFinanceView;

  const activeReport: ReportExportType = mode === 'kosan' ? 'properties' : financeSubTab;

  const [selectedMonth, setSelectedMonth] = useState<number>(initialNow.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(initialNow.getFullYear());
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const [expandedOverrides, setExpandedOverrides] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);

  const propertiesQuery = useQuery<Property[]>({
    queryKey: ['admin-properties-all'],
    queryFn: async () => {
      const res = await fetch('/api/proxy/admin/properties?all=1');
      if (!res.ok) return [];
      const json = await res.json();
      return (json?.data as Property[]) || [];
    },
  });

  const ownersQuery = useQuery<Owner[]>({
    queryKey: ['admin-owners-all'],
    queryFn: async () => {
      const res = await fetch('/api/proxy/admin/owners?all=1');
      if (!res.ok) return [];
      const json = await res.json();
      return (json?.data as Owner[]) || [];
    },
  });

  const propertiesList = propertiesQuery.data ?? [];
  const ownersList = ownersQuery.data ?? [];

  type ReportPayload =
    | { type: 'properties'; data: PropertiesReportData }
    | { type: 'cashflow'; data: FinancialSummary }
    | { type: 'owners'; data: OwnersReportData }
    | { type: 'uncollected'; data: UncollectedReportData }
    | { type: 'collected'; data: CollectedReportData };

  const reportQuery = useQuery<ReportPayload>({
    queryKey: [
      'admin-report',
      activeReport,
      selectedMonth,
      selectedYear,
      selectedPropertyId,
      selectedOwnerId,
      searchTerm,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        month: String(selectedMonth),
        year: String(selectedYear),
      });
      if (selectedPropertyId) params.append('property_id', selectedPropertyId);
      if (selectedOwnerId && activeReport !== 'cashflow' && activeReport !== 'properties') {
        params.append('owner_id', selectedOwnerId);
      }
      if (searchTerm.trim() && activeReport !== 'cashflow') {
        params.append('search', searchTerm.trim());
      }

      const endpointMap: Record<ReportExportType, string> = {
        properties: 'admin/reports/properties',
        cashflow: 'admin/reports/income',
        owners: 'admin/reports/owners',
        uncollected: 'admin/reports/uncollected',
        collected: 'admin/reports/collected',
      };

      const res = await fetch(`/api/proxy/${endpointMap[activeReport]}?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal memuat data laporan.');

      return { type: activeReport, data: json.data } as ReportPayload;
    },
  });

  const isLoading = reportQuery.isLoading || reportQuery.isFetching;
  const error =
    reportQuery.error instanceof Error ? reportQuery.error.message : null;

  const propertiesReport =
    reportQuery.data?.type === 'properties' ? reportQuery.data.data : null;
  const cashflowData =
    reportQuery.data?.type === 'cashflow' ? reportQuery.data.data : null;
  const ownersReport =
    reportQuery.data?.type === 'owners' ? reportQuery.data.data : null;
  const uncollectedReport =
    reportQuery.data?.type === 'uncollected' ? reportQuery.data.data : null;
  const collectedReport =
    reportQuery.data?.type === 'collected' ? reportQuery.data.data : null;

  const defaultExpandedProperties = useMemo(() => {
    const map: Record<string, boolean> = {};
    if (!propertiesReport) return map;
    const autoExpand =
      propertiesReport.properties.length <= 3 ||
      Boolean(searchTerm.trim() || selectedPropertyId);
    propertiesReport.properties.forEach((p, idx) => {
      map[p.property_id] = autoExpand || idx === 0;
    });
    return map;
  }, [propertiesReport, searchTerm, selectedPropertyId]);

  const expandedProperties = {
    ...defaultExpandedProperties,
    ...expandedOverrides,
  };

  const fetchActiveReport = () => {
    setExpandedOverrides({});
    reportQuery.refetch();
  };

  const togglePropertyExpand = (propertyId: string) => {
    setExpandedOverrides((prev) => ({
      ...prev,
      [propertyId]: !expandedProperties[propertyId],
    }));
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {mode === 'finance' ? (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: 'cashflow', label: 'Arus Kas', icon: TrendingUp },
                { id: 'owners', label: 'Per Pemilik', icon: UserCheck },
                { id: 'uncollected', label: 'Belum Tertagih', icon: Clock },
                { id: 'collected', label: 'Tertagih', icon: CheckCircle2 },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = financeSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSubTabState({
                        base: initialFinanceView,
                        current: tab.id as Exclude<ReportExportType, 'properties'>,
                      });
                      setPage(1);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                      isActive ? 'bg-teal-700 text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Rekap okupansi kamar &amp; realisasi penagihan per gedung kosan beserta rincian setiap nomor pintu.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(Number(e.target.value));
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
                setPage(1);
              }}
              className="px-3 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <Button variant="outline" size="sm" onClick={fetchActiveReport} className="text-xs h-9 px-3">
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>

            <ReportExportDropdown
              month={selectedMonth}
              year={selectedYear}
              reportType={activeReport}
              propertyId={selectedPropertyId || undefined}
              ownerId={selectedOwnerId || undefined}
              search={searchTerm || undefined}
            />
          </div>
        </div>

        {/* Search & Property / Owner Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          {activeReport !== 'cashflow' && (
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder={
                  activeReport === 'properties'
                    ? 'Cari no. pintu, penghuni, atau nama kosan...'
                    : 'Cari no. pintu, penghuni, atau no. tagihan...'
                }
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
              />
            </div>
          )}

          <select
            value={selectedPropertyId}
            onChange={(e) => {
              setSelectedPropertyId(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
          >
            <option value="">Semua Kosan / Properti</option>
            {propertiesList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {mode === 'finance' && activeReport !== 'cashflow' && (
            <select
              value={selectedOwnerId}
              onChange={(e) => {
                setSelectedOwnerId(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
            >
              <option value="">Semua Pemilik Kamar</option>
              {ownersList.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Mengkalkulasi data laporan...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 shadow-xs space-y-3">
          <h3 className="text-base font-semibold text-slate-900">Gagal Mengambil Data</h3>
          <p className="text-xs text-slate-500">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchActiveReport} className="mx-auto">
            Coba Lagi
          </Button>
        </div>
      ) : activeReport === 'properties' && propertiesReport ? (
        <div className="space-y-5">
          {/* Summary KPI Cards for Laporan Kosan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Okupansi Pintu</span>
                <Building2 className="w-4 h-4 text-teal-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {propertiesReport.summary.occupied_rooms}/{propertiesReport.summary.total_rooms}{' '}
                <span className="text-sm font-bold text-teal-700">
                  ({propertiesReport.summary.occupancy_rate}%)
                </span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {propertiesReport.summary.properties_count} kosan • {propertiesReport.summary.available_rooms} kosong
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total Ditagihkan</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {formatRupiah(propertiesReport.summary.total_invoiced)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">{propertiesReport.period_label}</p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 shadow-xs">
              <span className="text-xs font-semibold text-emerald-800">Total Tertagih (Lunas)</span>
              <p className="text-2xl font-black text-emerald-700 mt-1">
                {formatRupiah(propertiesReport.summary.total_collected)}
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                Kolektibilitas {propertiesReport.summary.collection_rate}%
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 shadow-xs">
              <span className="text-xs font-semibold text-rose-800">Belum Tertagih</span>
              <p className="text-2xl font-black text-rose-700 mt-1">
                {formatRupiah(propertiesReport.summary.total_uncollected)}
              </p>
              <p className="text-[11px] text-rose-700 mt-0.5">Piutang berjalan per kosan</p>
            </div>
          </div>

          {propertiesReport.properties.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
              <Building2 className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Tidak ada data kosan atau pintu yang sesuai filter.
            </div>
          ) : (
            <div className="space-y-4">
              {propertiesReport.properties
                .slice((page - 1) * perPage, page * perPage)
                .map((prop) => {
                  const isExpanded = Boolean(expandedProperties[prop.property_id]);

                  return (
                    <div
                      key={prop.property_id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                    >
                      <div className="p-5 bg-slate-50/70 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">{prop.property_name}</h3>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                              {prop.occupied_rooms}/{prop.total_rooms} Pintu Terisi ({prop.occupancy_rate}%)
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Tertagih {prop.collection_rate}%
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            {(prop.city || prop.address) && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {[prop.city, prop.address].filter(Boolean).join(' • ')}
                              </span>
                            )}
                            {prop.owner_name && <span>Pengelola/Pemilik: {prop.owner_name}</span>}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <div className="grid grid-cols-3 gap-2 text-right">
                            <div className="px-3 py-1.5 rounded-xl bg-white border border-slate-200">
                              <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                                Ditagihkan
                              </span>
                              <span className="text-xs font-bold text-slate-800">
                                {formatRupiah(prop.total_invoiced)}
                              </span>
                            </div>
                            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                              <span className="text-[10px] font-semibold uppercase text-emerald-700 block">
                                Tertagih
                              </span>
                              <span className="text-xs font-bold text-emerald-800">
                                {formatRupiah(prop.total_collected)}
                              </span>
                            </div>
                            <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200">
                              <span className="text-[10px] font-semibold uppercase text-rose-700 block">
                                Piutang
                              </span>
                              <span className="text-xs font-bold text-rose-800">
                                {formatRupiah(prop.total_uncollected)}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => togglePropertyExpand(prop.property_id)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          >
                            <DoorClosed className="w-3.5 h-3.5 text-teal-600" />
                            <span>{isExpanded ? 'Sembunyikan' : `Rincian (${prop.rooms.length})`}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="overflow-x-auto">
                          {prop.rooms.length === 0 ? (
                            <div className="p-6 text-center text-xs text-slate-400">
                              Belum ada unit pintu terdaftar di kosan ini.
                            </div>
                          ) : (
                            <table className="w-full text-left text-xs text-slate-600">
                              <thead className="bg-white border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                                <tr>
                                  <th className="py-2.5 px-5">No. Pintu &amp; Unit</th>
                                  <th className="py-2.5 px-4">Status Pintu</th>
                                  <th className="py-2.5 px-4">Penghuni Aktif</th>
                                  <th className="py-2.5 px-4">Pemilik</th>
                                  <th className="py-2.5 px-4">Tagihan</th>
                                  <th className="py-2.5 px-4 text-right">Ditagihkan</th>
                                  <th className="py-2.5 px-4 text-right">Tertagih</th>
                                  <th className="py-2.5 px-5 text-right">Belum Tertagih</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {prop.rooms.map((r) => (
                                  <tr key={r.room_id} className="hover:bg-slate-50/50">
                                    <td className="py-2.5 px-5">
                                      <span className="font-bold text-slate-900 block">
                                        Pintu {r.room_number}
                                      </span>
                                      <span className="text-[11px] text-slate-400">{r.room_name}</span>
                                    </td>
                                    <td className="py-2.5 px-4">
                                      <StatusBadge status={r.status} />
                                    </td>
                                    <td className="py-2.5 px-4 font-medium text-slate-700">
                                      {r.tenant_name || <span className="text-slate-400 italic">Kosong</span>}
                                    </td>
                                    <td className="py-2.5 px-4 text-slate-600">
                                      {r.owner_name || <span className="text-slate-400">-</span>}
                                    </td>
                                    <td className="py-2.5 px-4">
                                      {r.invoice_status ? (
                                        <div className="space-y-0.5">
                                          <StatusBadge status={r.invoice_status} />
                                          {r.invoice_number && (
                                            <span className="block font-mono text-[10px] text-slate-400">
                                              {r.invoice_number}
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-[11px] text-slate-400">Belum ada tagihan</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-4 text-right font-semibold text-slate-800">
                                      {formatRupiah(r.invoiced)}
                                    </td>
                                    <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                                      {formatRupiah(r.collected)}
                                    </td>
                                    <td className="py-2.5 px-5 text-right font-bold text-rose-700">
                                      {formatRupiah(r.uncollected)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {propertiesReport.properties.length > 0 && (
            <PaginationBar
              meta={{
                current_page: page,
                last_page: Math.max(1, Math.ceil(propertiesReport.properties.length / perPage)),
                per_page: perPage,
                total: propertiesReport.properties.length,
              }}
              displayedCount={propertiesReport.properties.slice((page - 1) * perPage, page * perPage).length}
              itemLabel="kosan"
              onPageChange={setPage}
              perPage={perPage}
              onPerPageChange={(nextPerPage) => {
                setPerPage(nextPerPage);
                setPage(1);
              }}
            />
          )}
        </div>
      ) : activeReport === 'cashflow' && cashflowData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-teal-50/60 to-white border border-emerald-200/80 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Total Pemasukan Bersih
                </span>
                <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-700 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                {formatRupiah(cashflowData.metrics.total_income)}
              </div>
              <div className="mt-2 text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>
                  {cashflowData.transactions_count} transaksi kas berhasil ({cashflowData.period.label})
                </span>
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-amber-50/50 to-white border border-amber-200/80 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  Estimasi Piutang Tertunda
                </span>
                <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-700 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl lg:text-3xl font-extrabold text-amber-900 tracking-tight">
                {formatRupiah(cashflowData.metrics.pending_receivables)}
              </div>
              <div className="mt-2 text-xs text-amber-700 flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Tagihan belum lunas / sebagian dibayar</span>
              </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500/10 via-indigo-50/50 to-white border border-indigo-200/80 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-800">
                  Tingkat Okupansi Properti
                </span>
                <div className="w-10 h-10 rounded-xl bg-indigo-100/80 text-indigo-700 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl lg:text-3xl font-extrabold text-indigo-950 tracking-tight">
                {cashflowData.metrics.occupancy_rate}%
              </div>
              <div className="mt-2 text-xs text-indigo-700 flex items-center gap-1.5 font-medium">
                <PieChart className="w-3.5 h-3.5" />
                <span>
                  {cashflowData.metrics.occupied_rooms} dari {cashflowData.metrics.total_rooms} unit kamar aktif terisi
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Tren Arus Kas (6 Bulan Terakhir)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Perbandingan realisasi kas masuk vs total tagihan diterbitkan.
                  </p>
                </div>
              </div>
              <FinancialCharts data={cashflowData.cashflow_trend} />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Distribusi Komponen</h2>
                <p className="text-xs text-slate-500 mt-0.5 mb-5">
                  Porsi pemasukan riil periode {cashflowData.period.label}.
                </p>

                <div className="space-y-4">
                  {cashflowData.category_breakdown.map((cat) => (
                    <div key={cat.type} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">{cat.name}</span>
                        <span className="text-slate-500 font-mono">
                          {formatRupiah(cat.amount)} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, cat.percentage))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                Kalkulasi dihitung otomatis berbasis kas riil yang telah terkonfirmasi lunas oleh sistem.
              </div>
            </div>
          </div>
        </div>
      ) : activeReport === 'owners' && ownersReport ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <span className="text-xs font-semibold text-slate-500">Total Tagihan Pemilik</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {formatRupiah(ownersReport.summary.total_invoiced)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {ownersReport.summary.owners_count} pemilik terdaftar
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-xs">
              <span className="text-xs font-semibold text-emerald-800">Total Tertagih (Lunas)</span>
              <p className="text-2xl font-black text-emerald-700 mt-1">
                {formatRupiah(ownersReport.summary.total_collected)}
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5">Siap disalurkan ke pemilik</p>
            </div>
            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-xs">
              <span className="text-xs font-semibold text-amber-800">Total Belum Tertagih</span>
              <p className="text-2xl font-black text-amber-800 mt-1">
                {formatRupiah(ownersReport.summary.total_uncollected)}
              </p>
              <p className="text-[11px] text-amber-700 mt-0.5">Piutang berjalan per pemilik</p>
            </div>
          </div>

          {ownersReport.owners.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
              <UserCheck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              Belum ada data pemilik kamar yang cocok dengan filter.
            </div>
          ) : (
            <div className="space-y-4">
              {ownersReport.owners
                .slice((page - 1) * perPage, page * perPage)
                .map((owner) => (
                  <div
                    key={owner.owner_id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                  >
                    <div className="p-5 bg-slate-50/70 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900">{owner.owner_name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                            {owner.occupied_rooms}/{owner.total_rooms} Kamar Terisi ({owner.occupancy_rate}%)
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1">
                          {owner.owner_phone && <span>Telp: {owner.owner_phone}</span>}
                          {owner.bank_name && (
                            <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                              <Landmark className="w-3.5 h-3.5 text-teal-600" />
                              {owner.bank_name} {owner.bank_account_number}
                              {owner.bank_account_holder ? ` (a.n. ${owner.bank_account_holder})` : ''}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 text-right">
                        <div className="px-3 py-1.5 rounded-xl bg-white border border-slate-200">
                          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                            Ditagihkan
                          </span>
                          <span className="text-xs font-bold text-slate-800">
                            {formatRupiah(owner.total_invoiced)}
                          </span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
                          <span className="text-[10px] font-semibold uppercase text-emerald-700 block">
                            Tertagih
                          </span>
                          <span className="text-xs font-bold text-emerald-800">
                            {formatRupiah(owner.total_collected)}
                          </span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200">
                          <span className="text-[10px] font-semibold uppercase text-rose-700 block">
                            Belum Tertagih
                          </span>
                          <span className="text-xs font-bold text-rose-800">
                            {formatRupiah(owner.total_uncollected)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {owner.rooms.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-slate-600">
                          <thead className="bg-white border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                            <tr>
                              <th className="py-2.5 px-5">No. Pintu &amp; Kosan</th>
                              <th className="py-2.5 px-4">Status</th>
                              <th className="py-2.5 px-4">Penghuni Aktif</th>
                              <th className="py-2.5 px-4 text-right">Tagihan Periode</th>
                              <th className="py-2.5 px-4 text-right">Tertagih</th>
                              <th className="py-2.5 px-5 text-right">Belum Tertagih</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {owner.rooms.map((r) => (
                              <tr key={r.room_id} className="hover:bg-slate-50/50">
                                <td className="py-2.5 px-5">
                                  <span className="font-semibold text-slate-900 block">
                                    Pintu {r.room_number} — {r.room_name}
                                  </span>
                                  {r.property_name && (
                                    <span className="text-[11px] text-slate-400">{r.property_name}</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4">
                                  <StatusBadge status={r.status} />
                                </td>
                                <td className="py-2.5 px-4 font-medium text-slate-700">
                                  {r.tenant_name || <span className="text-slate-400 italic">Kosong</span>}
                                </td>
                                <td className="py-2.5 px-4 text-right font-semibold text-slate-800">
                                  {formatRupiah(r.invoiced)}
                                </td>
                                <td className="py-2.5 px-4 text-right font-bold text-emerald-700">
                                  {formatRupiah(r.collected)}
                                </td>
                                <td className="py-2.5 px-5 text-right font-bold text-rose-700">
                                  {formatRupiah(r.uncollected)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {ownersReport.owners.length > 0 && (
            <PaginationBar
              meta={{
                current_page: page,
                last_page: Math.max(1, Math.ceil(ownersReport.owners.length / perPage)),
                per_page: perPage,
                total: ownersReport.owners.length,
              }}
              displayedCount={ownersReport.owners.slice((page - 1) * perPage, page * perPage).length}
              itemLabel="pemilik"
              onPageChange={setPage}
              perPage={perPage}
              onPerPageChange={(nextPerPage) => {
                setPerPage(nextPerPage);
                setPage(1);
              }}
            />
          )}
        </div>
      ) : activeReport === 'uncollected' && uncollectedReport ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="col-span-2 lg:col-span-1 p-4 rounded-2xl bg-rose-50/80 border border-rose-200">
              <span className="text-xs font-bold text-rose-800">Total Belum Tertagih</span>
              <p className="text-xl font-black text-rose-900 mt-1">
                {formatRupiah(uncollectedReport.summary.total_outstanding)}
              </p>
              <p className="text-[11px] text-rose-700 mt-0.5">
                {uncollectedReport.summary.invoices_count} tagihan menunggak
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Umur 0–7 Hari</span>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {formatRupiah(uncollectedReport.summary.aging_buckets['0_7'])}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-semibold text-amber-700">Umur 8–30 Hari</span>
              <p className="text-lg font-bold text-amber-800 mt-1">
                {formatRupiah(uncollectedReport.summary.aging_buckets['8_30'])}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-semibold text-orange-700">Umur 31–60 Hari</span>
              <p className="text-lg font-bold text-orange-800 mt-1">
                {formatRupiah(uncollectedReport.summary.aging_buckets['31_60'])}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-semibold text-rose-700">Umur &gt;60 Hari</span>
              <p className="text-lg font-bold text-rose-800 mt-1">
                {formatRupiah(uncollectedReport.summary.aging_buckets.gt_60)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">No. Tagihan &amp; Periode</th>
                    <th className="py-3.5 px-4">Penghuni &amp; Pintu</th>
                    <th className="py-3.5 px-4">Kosan / Pemilik</th>
                    <th className="py-3.5 px-4">Jatuh Tempo</th>
                    <th className="py-3.5 px-4">Umur Tunggakan</th>
                    <th className="py-3.5 px-4 text-right">Sisa Tagihan</th>
                    <th className="py-3.5 px-5 text-right">Tindak Lanjut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {uncollectedReport.items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        Tidak ada tagihan yang belum tertagih pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    uncollectedReport.items
                      .slice((page - 1) * perPage, page * perPage)
                      .map((item) => {
                        const cleanPhone = (item.tenant_phone || '').replace(/[^0-9]/g, '');
                        const waPhone = cleanPhone.startsWith('0')
                          ? '62' + cleanPhone.slice(1)
                          : cleanPhone;
                        const waText = encodeURIComponent(
                          `Halo ${item.tenant_name || ''}, mengingatkan tagihan sewa Kamar ${item.room_number || ''} (${item.invoice_number}) sebesar ${formatRupiah(item.remaining_amount)} dengan jatuh tempo ${item.due_date || '-'}. Mohon konfirmasi pembayarannya. Terima kasih.`
                        );

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/60">
                            <td className="py-3.5 px-5">
                              <span className="font-mono font-bold text-slate-900 block">
                                {item.invoice_number}
                              </span>
                              <span className="text-[11px] text-slate-400">Periode {item.period}</span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-bold text-slate-900 block">
                                {item.tenant_name || '-'}
                              </span>
                              <span className="text-[11px] text-teal-700 font-semibold">
                                Pintu {item.room_number || '-'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-medium text-slate-700 block">
                                {item.property_name || '-'}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                Pemilik: {item.owner_name || '-'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="font-semibold text-slate-800 block">
                                JT 1: {item.due_date || '-'}
                              </span>
                              {item.promised_date && (
                                <span className="text-[10px] font-bold text-indigo-700">
                                  Janji Bayar: {item.promised_date}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  item.days_overdue > 30
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : item.days_overdue > 0
                                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {item.days_overdue > 0
                                  ? `${item.days_overdue} hari (${item.aging_bucket})`
                                  : 'Belum Lewat JT'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-bold text-rose-700">
                              {formatRupiah(item.remaining_amount)}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              {waPhone && (
                                <a
                                  href={`https://wa.me/${waPhone}?text=${waText}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
                                >
                                  <span>Tagih WA</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <PaginationBar
            meta={{
              current_page: page,
              last_page: Math.max(1, Math.ceil(uncollectedReport.items.length / perPage)),
              per_page: perPage,
              total: uncollectedReport.items.length,
            }}
            displayedCount={uncollectedReport.items.slice((page - 1) * perPage, page * perPage).length}
            itemLabel="tagihan menunggak"
            onPageChange={setPage}
            perPage={perPage}
            onPerPageChange={(nextPerPage) => {
              setPerPage(nextPerPage);
              setPage(1);
            }}
          />
        </div>
      ) : activeReport === 'collected' && collectedReport ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <span className="text-xs font-bold text-emerald-800">Total Realisasi Tertagih</span>
              <p className="text-2xl font-black text-emerald-800 mt-1">
                {formatRupiah(collectedReport.summary.total_collected)}
              </p>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                {collectedReport.summary.invoices_count} tagihan lunas / terbayar
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-semibold text-slate-500">Total Tagihan Diterbitkan</span>
              <p className="text-2xl font-black text-slate-900 mt-1">
                {formatRupiah(collectedReport.summary.total_invoiced)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Pada periode terpilih</p>
            </div>
            <div className="p-5 rounded-2xl bg-teal-50/70 border border-teal-200">
              <span className="text-xs font-bold text-teal-800">Rasio Kolektibilitas</span>
              <p className="text-2xl font-black text-teal-900 mt-1">
                {collectedReport.summary.collection_rate}%
              </p>
              <p className="text-[11px] text-teal-700 mt-0.5">Persentase tertagih vs ditagihkan</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">No. Tagihan &amp; Periode</th>
                    <th className="py-3.5 px-4">Penghuni &amp; Pintu</th>
                    <th className="py-3.5 px-4">Kosan / Pemilik</th>
                    <th className="py-3.5 px-4">Tanggal Bayar</th>
                    <th className="py-3.5 px-4">Metode</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Nominal Tertagih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {collectedReport.items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        Belum ada data tagihan tertagih pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    collectedReport.items
                      .slice((page - 1) * perPage, page * perPage)
                      .map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/60">
                          <td className="py-3.5 px-5">
                            <span className="font-mono font-bold text-slate-900 block">
                              {item.invoice_number}
                            </span>
                            <span className="text-[11px] text-slate-400">Periode {item.period}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-slate-900 block">
                              {item.tenant_name || '-'}
                            </span>
                            <span className="text-[11px] text-teal-700 font-semibold">
                              Pintu {item.room_number || '-'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-slate-700 block">
                              {item.property_name || '-'}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Pemilik: {item.owner_name || '-'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-700">{item.paid_at || '-'}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold capitalize">
                              {item.payment_method.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={item.status} />
                          </td>
                          <td className="py-3.5 px-5 text-right font-bold text-emerald-700">
                            {formatRupiah(item.collected_amount)}
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <PaginationBar
            meta={{
              current_page: page,
              last_page: Math.max(1, Math.ceil(collectedReport.items.length / perPage)),
              per_page: perPage,
              total: collectedReport.items.length,
            }}
            displayedCount={collectedReport.items.slice((page - 1) * perPage, page * perPage).length}
            itemLabel="pembayaran"
            onPageChange={setPage}
            perPage={perPage}
            onPerPageChange={(nextPerPage) => {
              setPerPage(nextPerPage);
              setPage(1);
            }}
          />
        </div>
      ) : null}
    </div>
  );
};
