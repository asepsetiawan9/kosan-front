'use client';

import React, { useState } from 'react';
import { Download, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { apiRequest } from '@/lib/api';

export type ImportEntityType = 'properties' | 'owners' | 'rooms' | 'tenancies';

interface ImportResult {
  message: string;
  data: {
    created: number;
    updated: number;
    skipped: number;
    errors: string[];
  };
}

interface ImportDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: ImportEntityType;
  title: string;
  description?: string;
  onSuccess: () => void;
}

export const ImportDataModal: React.FC<ImportDataModalProps> = ({
  isOpen,
  onClose,
  type,
  title,
  description = 'Unduh template Excel terlebih dahulu agar format kolom seragam, lalu unggah file yang sudah diisi.',
  onSuccess,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleClose = () => {
    setSelectedFile(null);
    setErrorMsg(null);
    setResult(null);
    onClose();
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Pilih file Excel (.xlsx / .xls / .csv) terlebih dahulu.');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('type', type);
      formData.append('file', selectedFile);

      const res = await apiRequest<ImportResult>('admin/import', {
        method: 'POST',
        body: formData,
      });

      setResult(res);
      setSelectedFile(null);
      onSuccess();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengimport data.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} description={description} maxWidth="md">
      <form onSubmit={handleUpload} className="space-y-4">
        <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
            <div className="text-xs text-teal-900">
              <p className="font-bold">1. Unduh Template Seragam</p>
              <p className="text-teal-700/90 mt-0.5">
                Berisi header kolom resmi &amp; 1 baris contoh pengisian.
              </p>
            </div>
          </div>
          <a
            href={`/api/proxy/admin/import/template?type=${type}`}
            download
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-teal-300 text-teal-800 hover:bg-teal-100 text-xs font-bold transition shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh Template
          </a>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 mb-1.5 block">
            2. Pilih File Excel / CSV yang Sudah Diisi (.xlsx, .xls, .csv)
          </label>
          <div className="flex items-center gap-2">
            <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-teal-500 transition truncate">
              <Upload className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="truncate text-slate-700 font-medium">
                {selectedFile ? selectedFile.name : 'Klik untuk memilih file...'}
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] || null);
                  setErrorMsg(null);
                }}
              />
            </label>
            {selectedFile && (
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                title="Hapus file terpilih"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {result && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{result.message}</span>
            </div>
            {result.data.errors.length > 0 && (
              <div className="mt-2 p-2.5 rounded-lg bg-white border border-amber-200 text-amber-900 max-h-32 overflow-y-auto space-y-1">
                <p className="font-semibold text-[11px] text-amber-800">Detail baris dilewati:</p>
                {result.data.errors.map((err, idx) => (
                  <p key={idx} className="text-[11px]">
                    • {err}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={handleClose}>
            Tutup
          </Button>
          <Button
            type="submit"
            isLoading={isUploading}
            disabled={!selectedFile}
            className="gradient-emerald-glow shadow-emerald-glow cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Proses Import Data
          </Button>
        </div>
      </form>
    </Modal>
  );
};
