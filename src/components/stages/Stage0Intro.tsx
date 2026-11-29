import React from 'react';
import { ArrowRight, UserCheck, Target, Compass } from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';

interface Stage0IntroProps {
  state: MPIState;
  onUpdateStudent: (patch: Partial<MPIState['student']>) => void;
  onCompleteStage: () => void;
}

export const Stage0Intro: React.FC<Stage0IntroProps> = ({
  state,
  onUpdateStudent,
  onCompleteStage,
}) => {
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleStart = () => {
    if (!state.student.name.trim()) {
      setErrorMsg('Yuk tuliskan nama lengkapmu terlebih dahulu sebelum berangkat menjelajah!');
      return;
    }
    if (!state.student.absentNumber.trim()) {
      setErrorMsg('Jangan lupa isi nomor absenmu agar tercatat di LKPD PDF.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner bernuansa alam */}
      <div className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#166534]">
                {MPI_CONFIG.identitas.sekolah} · {MPI_CONFIG.identitas.mapel} {MPI_CONFIG.identitas.jenjang} · {MPI_CONFIG.identitas.durasi}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14532D] text-balance">
                Petualangan Sains Desa Sumberjambe: Misteri Gelombang & Frekuensi Bunyi
              </h1>
              <p className="text-[15px] leading-relaxed text-[#334155]">
                Selamat datang di pos lapangan IPA! Bersama Profesor Cilik, kamu akan menyelidiki sifat gelombang, mengukur cepat rambat pada berbagai medium pedesaan, dan mengidentifikasi jenis bunyi berdasarkan frekuensinya.
              </p>
            </div>

            <div className="rounded-lg border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#166534]">
                <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Tujuan Pembelajaran</span>
              </div>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-[#1E293B]">
                {MPI_CONFIG.tujuanPembelajaran.map((tujuan, idx) => (
                  <li key={idx}>{tujuan}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Ilustrasi SVG Pedesaan Sumberjambe */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <svg
              viewBox="0 0 420 260"
              className="w-full h-full min-h-[210px] rounded-xl border border-[#D4E4D1] bg-[#EBF5EE]"
              role="img"
              aria-label="Ilustrasi alam pedesaan Sumberjambe dengan pegunungan, sawah, sungai, dan gelombang bunyi"
            >
              <rect width="420" height="260" fill="#EFF8F2" />
              <circle cx="348" cy="54" r="24" fill="#FDE68A" />
              <path d="M0 155 L95 75 L195 148 L290 68 L420 155 L420 260 L0 260 Z" fill="#BBF7D0" />
              <path d="M0 175 L125 110 L245 170 L355 102 L420 158 L420 260 L0 260 Z" fill="#86EFAC" />
              <path d="M0 185 Q210 165 420 190 L420 260 L0 260 Z" fill="#4ADE80" fillOpacity="0.45" />
              <path d="M165 182 Q210 205 180 260 L265 260 Q255 205 205 182 Z" fill="#38BDF8" fillOpacity="0.7" />
              <rect x="46" y="135" width="7" height="58" rx="3" fill="#15803D" />
              <circle cx="49" cy="128" r="18" fill="#166534" />
              <rect x="74" y="145" width="6" height="48" rx="3" fill="#15803D" />
              <circle cx="77" cy="140" r="14" fill="#22C55E" />
              <path
                d="M120 75 Q145 55 170 75 T220 75 T270 75"
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M120 92 Q145 78 170 92 T220 92 T270 92"
                fill="none"
                stroke="#0369A1"
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              <text x="195" y="48" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="600">
                Gelombang & Bunyi di Alam Sumberjambe
              </text>
            </svg>
          </div>
        </div>
      </div>

      <ProfesorCilik
        mood="happy"
        message="Halo Sahabat Sains SMPN 1 Sumberjambe! Aku Profesor Cilik. Sebelum kita masuk ke Lab Maya untuk mengukur frekuensi, panjang gelombang, dan jenis-jenis bunyi di alam desa, ayo catat identitasmu dulu sebagai peneliti resmi!"
      />

      {/* Form Identitas tanpa tag <form> bawaan */}
      <section
        aria-label="Identitas Peserta Didik"
        className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-lg font-bold text-[#14532D]">
          <UserCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2>Identitas Peneliti Muda</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="student-name" className="block text-sm font-semibold text-[#1E293B]">
              Nama Lengkap <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              value={state.student.name}
              onChange={(e) => onUpdateStudent({ name: e.target.value })}
              placeholder="Contoh: Ahmad Pratama"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#15803D] min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-class" className="block text-sm font-semibold text-[#1E293B]">
              Kelas <span className="text-[#B91C1C]">*</span>
            </label>
            <select
              id="student-class"
              value={state.student.className}
              onChange={(e) => onUpdateStudent({ className: e.target.value })}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#15803D] min-h-[44px]"
            >
              {MPI_CONFIG.kelasPilihan.map((kls) => (
                <option key={kls} value={kls}>
                  Kelas {kls}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-absent" className="block text-sm font-semibold text-[#1E293B]">
              Nomor Absen <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="student-absent"
              type="text"
              inputMode="numeric"
              value={state.student.absentNumber}
              onChange={(e) => onUpdateStudent({ absentNumber: e.target.value })}
              placeholder="Contoh: 12"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] font-mono-tabular focus:border-[#15803D] min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="student-date" className="block text-sm font-semibold text-[#1E293B]">
              Tanggal Otomatis
            </label>
            <input
              id="student-date"
              type="text"
              readOnly
              value={state.student.date}
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#475569] min-h-[44px]"
            />
          </div>
        </div>

        {/* Ringkasan Rute Misi */}
        <div className="rounded-lg border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#166534]">
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Rute 7 Misi Petualanganmu</span>
          </div>
          <p className="text-xs sm:text-sm text-[#334155]">
            Misi 1: Temukan Masalah → Misi 2: Pelajari Konsep Gelombang & Jenis Bunyi → Misi 3: Lab Maya Gelombang → Misi 4: Olah Data & Grafik → Misi 5: Rancang Pos Pemantau Bunyi Desa → Misi 6: Simpulkan → Misi 7: Evaluasi & Unduh PDF LKPD.
          </p>
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#166534] transition-colors min-h-[44px]"
          >
            <span>Mulai Misi 1</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
