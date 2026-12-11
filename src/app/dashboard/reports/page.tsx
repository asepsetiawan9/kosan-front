'use client';

import React, { useEffect, useState } from 'react';
import {
  FinancialSummary,
  OwnersReportData,
  UncollectedReportData,
  CollectedReportData,
  Owner,
} from '@/lib/types';
import FinancialCharts from '@/components/admin/FinancialCharts';
import ReportExportDropdown from '@/components/admin/ReportExportDropdown';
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
  DoorClosed,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PaginationBar } from '@/components/ui/PaginationBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatRupiah } from '@/lib/api';

const MONTHS = [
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

type ReportTab = 'cashflow' | 'owners' | 'uncollected' | 'collected';

export default function FinancialReportsPage() {
  const now = new Date();
  const [activeTab, setActiveTab] = useState<ReportTab>('cashflow');
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');

  const [ownersList, setOwnersList] = useState<Owner[]>([]);
  const [cashflowData, setCashflowData] = useState<FinancialSummary | null>(null);
  const [ownersReport, setOwnersReport] = useState<OwnersReportData | null>(null);
  const [uncollectedReport, setUncollectedReport] = useState<UncollectedReportData | null>(null);
  const [collectedReport, setCollectedReport] = useState<CollectedReportData | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);

  useEffect(() => {
    fetch('/api/proxy/admin/owners?all=1')
      .then((r) => r.json())
      .then((j) => {
        if (j?.data) setOwnersList(j.data);
      })
      .catch(() => {});
  }, []);

  const fetchActiveReport = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        month: String(selectedMonth),
        year: String(selectedYear),
      });
      if (selectedOwnerId) {
        params.append('owner_id', selectedOwnerId);
      }

      if (activeTab === 'cashflow') {
        const res = await fetch(`/api/proxy/admin/reports/income?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Gagal memuat laporan arus kas.');
        setCashflowData(json.data);
      } else if (activeTab === 'owners') {
        const res = await fetch(`/api/proxy/admin/reports/owners?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Gagal memuat laporan per pemilik.');
        setOwnersReport(json.data);
      } else if (activeTab === 'uncollected') {
        const res = await fetch(`/api/proxy/admin/reports/uncollected?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Gagal memuat laporan belum tertagih.');
        setUncollectedReport(json.data);
      } else if (activeTab === 'collected') {
        const res = await fetch(`/api/proxy/admin/reports/collected?${params.toString()}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'Gagal memuat laporan tertagih.');
        setCollectedReport(json.data);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchActiveReport();
  }, [activeTab, selectedMonth, selectedYear, selectedOwnerId]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header & Period Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Pusat Laporan Keuangan & Kolektibilitas
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Laporan arus kas, laporan per pemilik kamar, piutang belum tertagih, dan realisasi tertagih
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab !== 'cashflow' && (
            <select
              value={selectedOwnerId}
              onChange={(e) => setSelectedOwnerId(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 shadow-xs focus:outline-none focus:border-teal-600"
            >
              <option value="">Semua Pemilik Kamar</option>
              {ownersList.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 shadow-xs focus:outline-none focus:border-teal-600"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 shadow-xs focus:outline-none focus:border-teal-600"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <Button variant="outline" size="sm" onClick={fetchActiveReport} className="text-xs gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>

          <ReportExportDropdown month={selectedMonth} year={selectedYear} />
        </div>
      </div>

      {/* Report Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs">
        {[
          { id: 'cashflow', label: 'Ringkasan Arus Kas', icon: TrendingUp },
          { id: 'owners', label: 'Laporan per Pemilik', icon: UserCheck },
          { id: 'uncollected', label: 'Laporan Belum Tertagih', icon: Clock },
          { id: 'collected', label: 'Laporan Tertagih', icon: CheckCircle2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as ReportTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="p-20 text-center bg-white rounded-2xl border border-slate-200 shadow-xs">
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
      ) : activeTab === 'cashflow' && cashflowData ? (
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
                Kalkulasi dihitung secara otomatis berbasis kas riil yang telah terkonfirmasi lunas oleh sistem.
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'owners' && ownersReport ? (
        <div className="space-y-6">
          {/* Summary Cards per Pemilik */}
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
              Belum ada data pemilik kamar terdaftar.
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
                            <th className="py-2.5 px-5">Unit Kamar</th>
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
                              <td className="py-2.5 px-5 font-semibold text-slate-900">
                                Unit {r.room_number} — {r.room_name}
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
      ) : activeTab === 'uncollected' && uncollectedReport ? (
        <div className="space-y-6">
          {/* Aging Buckets & Outstanding Summary */}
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

          {/* Uncollected Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">No. Tagihan & Periode</th>
                    <th className="py-3.5 px-4">Penghuni & Kamar</th>
                    <th className="py-3.5 px-4">Pemilik</th>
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
                              Kamar {item.room_number || '-'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-700">
                            {item.owner_name || <span className="text-slate-400 italic">-</span>}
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
      ) : activeTab === 'collected' && collectedReport ? (
        <div className="space-y-6">
          {/* Summary Cards Tertagih */}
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

          {/* Collected Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase">
                  <tr>
                    <th className="py-3.5 px-5">No. Tagihan & Periode</th>
                    <th className="py-3.5 px-4">Penghuni & Kamar</th>
                    <th className="py-3.5 px-4">Pemilik</th>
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
                            Kamar {item.room_number || '-'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {item.owner_name || <span className="text-slate-400 italic">-</span>}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {item.paid_at || '-'}
                        </td>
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
}
