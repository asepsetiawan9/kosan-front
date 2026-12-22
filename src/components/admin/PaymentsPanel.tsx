'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, CheckCircle2, X, Clock, CreditCard } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PaymentVerificationTable } from '@/components/admin/PaymentVerificationTable';
import { PaymentReceiptModal } from '@/components/admin/PaymentReceiptModal';
import { PaginationBar, PaginationMeta } from '@/components/ui/PaginationBar';
import { apiRequest } from '@/lib/api';
import { Payment, Property } from '@/lib/types';

export const PaymentsPanel: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(20);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data: propertiesData } = useQuery<{ data: Property[] }>({
    queryKey: ['properties', 'all'],
    queryFn: () => apiRequest<{ data: Property[] }>('admin/properties?all=1'),
  });

  const { data: paymentsData, isLoading } = useQuery<{ data: Payment[]; meta?: PaginationMeta }>({
    queryKey: ['payments', selectedStatus, selectedMethod, selectedProperty, searchTerm, page, perPage],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('per_page', String(perPage));
      if (selectedStatus) params.append('status', selectedStatus);
      if (selectedMethod) params.append('method', selectedMethod);
      if (selectedProperty) params.append('property_id', selectedProperty);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      return apiRequest<{ data: Payment[]; meta?: PaginationMeta }>(`admin/payments?${params.toString()}`);
    },
  });

  const { data: pendingMeta } = useQuery<{ data: Payment[]; meta?: PaginationMeta }>({
    queryKey: ['payments-pending-count'],
    queryFn: () => apiRequest<{ data: Payment[]; meta?: PaginationMeta }>('admin/payments?status=pending&per_page=1'),
  });

  const properties = propertiesData?.data || [];
  const payments = paymentsData?.data || [];
  const pendingCount = pendingMeta?.meta?.total ?? 0;

  const handleVerified = () => {
    queryClient.invalidateQueries({ queryKey: ['payments'] });
    queryClient.invalidateQueries({ queryKey: ['payments-pending-count'] });
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    queryClient.invalidateQueries({ queryKey: ['payment-promises'] });
    setSuccessMessage('Status pembayaran berhasil diperbarui.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  return (
    <div className="space-y-5">
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => {
            setSelectedStatus(selectedStatus === 'pending' ? '' : 'pending');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === 'pending'
              ? 'bg-amber-50/90 border-amber-300 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="text-xs font-semibold text-amber-800">Menunggu Verifikasi</span>
            <p className="text-2xl font-black text-amber-900 mt-0.5">{pendingCount}</p>
            <p className="text-[11px] text-slate-500">Bukti transfer manual perlu dicek admin</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedStatus('');
            setPage(1);
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            selectedStatus === ''
              ? 'bg-teal-50/60 border-teal-200 shadow-xs'
              : 'bg-white border-slate-200/90 hover:bg-slate-50'
          }`}
        >
          <div>
            <span className="text-xs font-semibold text-slate-600">Total Transaksi Pembayaran</span>
            <p className="text-2xl font-black text-slate-900 mt-0.5">
              {paymentsData?.meta?.total ?? payments.length}
            </p>
            <p className="text-[11px] text-slate-500">Transfer manual & pembayaran gateway online</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari no. pintu, penyewa, HP, no. tagihan..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition"
            />
          </div>

          <select
            value={selectedProperty}
            onChange={(e) => {
              setSelectedProperty(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Kosan / Properti</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Status Pembayaran</option>
            <option value="pending">Menunggu Verifikasi</option>
            <option value="success">Lunas / Berhasil</option>
            <option value="failed">Ditolak / Gagal</option>
          </select>

          <select
            value={selectedMethod}
            onChange={(e) => {
              setSelectedMethod(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:border-teal-600 focus:bg-white transition text-slate-700"
          >
            <option value="">Semua Metode Pembayaran</option>
            <option value="manual_transfer">Transfer Bank Manual</option>
            <option value="gateway">Payment Gateway Otomatis</option>
          </select>
        </div>
      </Card>

      <PaymentVerificationTable
        payments={payments}
        isLoading={isLoading}
        onSelectPayment={(payment) => setSelectedPayment(payment)}
      />

      <PaginationBar
        meta={paymentsData?.meta}
        displayedCount={payments.length}
        itemLabel="pembayaran"
        onPageChange={setPage}
        perPage={perPage}
        onPerPageChange={(nextPerPage) => {
          setPerPage(nextPerPage);
          setPage(1);
        }}
      />

      <PaymentReceiptModal
        key={selectedPayment?.id ?? 'none'}
        payment={selectedPayment}
        isOpen={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        onVerified={handleVerified}
      />
    </div>
  );
};
