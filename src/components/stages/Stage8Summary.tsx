import React from 'react';
import { Award, Download, RotateCcw, BookOpen, CheckCircle2, ArrowLeft } from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MPIState } from '../../types/mpiTypes';
import { getAchievementLevel } from '../../utils/stateStorage';
import { exportLKPDToPDF } from '../../utils/pdfExporter';
import { ProfesorCilik } from '../ProfesorCilik';

interface Stage8SummaryProps {
  state: MPIState;
  chartDataUrl: string | null;
  onBack: () => void;
  onRequestReset: () => void;
}

export const Stage8Summary: React.FC<Stage8SummaryProps> = ({
  state,
  chartDataUrl,
  onBack,
  onRequestReset,
}) => {
  const [pdfStatus, setPdfStatus] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const levelInfo = getAchievementLevel(state.points);

  const isAllMandatoryReady =
    Boolean(state.student.name.trim()) &&
    state.stage3.waveTrials.length >= MPI_CONFIG.simulasiGelombang.minRekamPercobaan &&
    state.stage7.submitted;

  const uniqueZones = Array.from(new Set(state.stage3.waveTrials.map((t) => t.zoneLabel)));

  const handleDownloadPDF = () => {
    const res = exportLKPDToPDF(state, chartDataUrl);
    if (res.success) {
      setPdfStatus({
        ok: true,
        msg: `Berhasil mengunduh ${res.filename}! Silakan kumpulkan kepada Bapak/Ibu Guru IPA.`,
      });
    } else {
      setPdfStatus({
        ok: false,
        msg: `Gagal membuat PDF: ${res.error || 'Terjadi kesalahan.'}`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <ProfesorCilik
        mood="celebrate"
        title="Misi Petualangan Tuntas!"
        message={`Selamat, ${state.student.name || 'Peneliti Muda'}! Kamu telah menyelesaikan seluruh misi penyelidikan Gelombang & Jenis Bunyi di Desa Sumberjambe bersama Profesor Cilik. Sekarang unduh LKPD PDF sebagai bukti hasil belajarmu!`}
      />

      <section aria-label="Rekap Skor dan Lencana" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#166534]">Peserta Didik</p>
            <p className="text-lg font-bold text-[#14532D]">{state.student.name}</p>
            <p className="text-xs text-[#475569]">
              Kelas {state.student.className} · Absen {state.student.absentNumber} · {state.student.date}
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#0369A1]">Skor Evaluasi & Poin</p>
            <p className="text-2xl font-bold text-[#0F172A] font-mono-tabular">
              {state.stage7.score}/100 <span className="text-sm font-normal text-[#475569]">({state.points} Poin)</span>
            </p>
            <p className="text-xs font-semibold text-[#15803D]">{levelInfo.title}</p>
          </div>

          <div className="rounded-xl border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#B45309]">Data Lab Maya Gelombang</p>
            <p className="text-lg font-bold text-[#0F172A] font-mono-tabular">
              {state.stage3.waveTrials.length} Percobaan ({uniqueZones.length} Zona Bunyi)
            </p>
            <p className="text-xs text-[#475569]">Semua data berlabel &ldquo;Data Simulasi&rdquo;</p>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-base font-bold text-[#14532D] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
            <span>Koleksi Lencana Misi ({state.earnedBadges.length}/{MPI_CONFIG.tahapList.length - 1})</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MPI_CONFIG.tahapList
              .filter((t) => t.id < 8)
              .map((tahap) => {
                const earned = state.earnedBadges.includes(String(tahap.id));
                return (
                  <div
                    key={tahap.id}
                    className={`flex items-center gap-2 rounded-lg border p-3 text-xs font-semibold ${
                      earned
                        ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{tahap.badge}</span>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#14532D]">Unduh LKPD Digital (PDF)</h3>
            <p className="text-xs sm:text-sm text-[#1E293B]">
              Berisi identitas, seluruh jawaban Misi 1–7, tabel data simulasi gelombang, grafik canvas, skor, dan lencana.
            </p>
          </div>
          <button
            type="button"
            disabled={!isAllMandatoryReady}
            onClick={handleDownloadPDF}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Unduh LKPD PDF</span>
          </button>
        </div>

        {pdfStatus && (
          <p
            role="status"
            className={`rounded-lg border p-3 text-sm font-medium ${
              pdfStatus.ok
                ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            {pdfStatus.msg}
          </p>
        )}
      </section>

      <section aria-label="Fakta Sains dan Sumber Rujukan" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-base font-bold text-[#14532D]">
          <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h3>Fakta Sains & Sumber Rujukan</h3>
        </div>
        <ul className="space-y-2.5 text-sm text-[#334155]">
          {MPI_CONFIG.sumberRujukan.map((ref, idx) => (
            <li key={idx} className="rounded-lg border border-[#E4ECE2] bg-[#F7FAF6] p-3">
              <strong className="text-[#14532D]">{ref.lembaga}:</strong> {ref.keterangan}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4ECE2]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD9C7] bg-[#F7FAF6] px-4 py-2.5 text-sm font-semibold text-[#1A261C] hover:bg-[#EDF5EE] min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Evaluasi</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-semibold text-[#991B1B] hover:bg-[#FEE2E2] min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Mulai Ulang Petualangan</span>
          </button>
        </div>
      </section>
    </div>
  );
};
