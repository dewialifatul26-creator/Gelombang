import React from 'react';
import { X, Download, BookOpen, Sliders, Share2 } from 'lucide-react';
import { MPI_CONFIG } from '../config/mpiConfig';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4ECE2] pb-3">
          <div>
            <h2 id="teacher-guide-title" className="text-xl font-bold text-[#14532D]">
              Panduan Guru — {MPI_CONFIG.identitas.sekolah}
            </h2>
            <p className="text-sm text-[#4A5D4D] mt-0.5">
              Cara mengedit konten, menjalankan Lab Maya Gelombang, dan membagikan ke peserta didik.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="inline-flex items-center justify-center rounded-lg border border-[#D5E0D2] p-2 text-[#334155] hover:bg-[#F1F5F9] min-h-[40px] min-w-[40px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#1E293B]">
          <div className="rounded-lg border border-[#D5E0D2] bg-[#F7FAF6] p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#166534]">
              <Sliders className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>1. Mengganti Konten, Soal, & Parameter Simulasi</span>
            </div>
            <p>
              Seluruh identitas sekolah, tujuan pembelajaran, batas frekuensi simulasi (<span className="font-mono-tabular">5 Hz – 40.000 Hz</span>),
              daftar medium rambat, dan 5 soal evaluasi gelombang terkumpul di satu objek konfigurasi terpusat pada file{' '}
              <code className="rounded bg-[#E6EFE4] px-1.5 py-0.5 font-mono-tabular text-xs">src/config/mpiConfig.ts</code> (atau bagian paling atas{' '}
              <code className="rounded bg-[#E6EFE4] px-1.5 py-0.5 font-mono-tabular text-xs">const MPI_CONFIG = ...</code> pada versi file tunggal HTML).
            </p>
          </div>

          <div className="rounded-lg border border-[#D5E0D2] bg-[#F7FAF6] p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#166534]">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>2. Menjalankan di Kelas (3 JP / ± 120 Menit)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>Minta siswa mengisi Nama, Kelas, dan Nomor Absen pada Tahap 0. Jawaban tersimpan otomatis di browser (<span className="font-mono-tabular">localStorage</span>).</li>
              <li>Siswa menyelesaikan Misi 1 s.d. 7 secara berurutan. Tombol lanjut aktif setelah isian wajib terpenuhi.</li>
              <li>Pada Misi 3 (Lab Maya Gelombang), siswa merekam minimal 3 data simulasi gelombang (mencakup Infrasonik, Audiosonik, dan Ultrasonik).</li>
              <li>Di akhir Tahap 8, siswa mengunduh LKPD PDF bernama <span className="font-mono-tabular">LKPD_Gelombang_[NamaSiswa].pdf</span> berisi seluruh jawaban, tabel data simulasi, dan grafik canvas.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-[#D5E0D2] bg-[#F7FAF6] p-4 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-[#166534]">
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>3. Membagikan ke Siswa (Online atau 1-File HTML Offline)</span>
            </div>
            <p>
              Anda dapat membagikan tautan aplikasi ini langsung melalui grup WhatsApp kelas atau Google Classroom, atau mengunduh versi{' '}
              <strong>1-File HTML Tunggal</strong> agar siswa bisa membukanya langsung di HP/Chromebook.
            </p>
            <div>
              <a
                href="/MPI_Gelombang_SMPN1_Sumberjambe.html"
                download="MPI_Gelombang_SMPN1_Sumberjambe.html"
                className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] transition-colors min-h-[44px]"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Unduh Versi 1-File HTML (.html)</span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-[#E4ECE2]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#CBD9C7] bg-[#F7FAF6] px-5 py-2.5 text-sm font-semibold text-[#1A261C] hover:bg-[#EDF5EE] min-h-[44px]"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
};
