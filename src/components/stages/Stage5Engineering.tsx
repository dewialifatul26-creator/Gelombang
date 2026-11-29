import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Wrench, CheckCircle2, AlertCircle } from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';
import { playFeedbackChime } from '../../utils/soundFx';

interface Stage5EngineeringProps {
  state: MPIState;
  onUpdateStage5: (patch: Partial<MPIState['stage5']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

export const Stage5Engineering: React.FC<Stage5EngineeringProps> = ({
  state,
  onUpdateStage5,
  onBack,
  onCompleteStage,
}) => {
  const [checkMsg, setCheckMsg] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const [errorMsg, setErrorMsg] = React.useState('');

  const moveStep = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= state.stage5.systemSequence.length) return;
    const copy = [...state.stage5.systemSequence];
    const temp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = temp;
    onUpdateStage5({ systemSequence: copy });
    setCheckMsg(null);
  };

  const handleValidateDesign = () => {
    const infraOk = state.stage5.infraSensorChoice === 'infrasonik_seismik';
    const ultraOk = state.stage5.ultraSensorChoice === 'ultrasonik_ekolokasi';
    const audioOk = state.stage5.audioAlertChoice === 'audiosonik_sirene';
    const expectedOrder = MPI_CONFIG.misi5Rekayasa.urutanBenarSistem.map((s) => s.id);
    const orderOk = state.stage5.systemSequence.every((id, i) => id === expectedOrder[i]);

    if (infraOk && ultraOk && audioOk && orderOk) {
      setCheckMsg({
        ok: true,
        msg: 'Rancangan Pos Pemantau Gelombang & Bunyi Desa Sumberjambe sudah tepat secara ilmiah!',
      });
      playFeedbackChime('success', state.soundMuted);
    } else {
      const notes: string[] = [];
      if (!infraOk) notes.push('Deteksi getaran tanah dini membutuhkan sensor Infrasonik (< 20 Hz).');
      if (!ultraOk) notes.push('Deteksi kelelawar / jarak pantul kebun memakai sensor Ultrasonik (> 20.000 Hz).');
      if (!audioOk) notes.push('Peringatan suara ke warga harus menggunakan rentang Audiosonik (20–20.000 Hz) agar terdengar manusia.');
      if (!orderOk) notes.push('Urutan kerja alat: Tangkap getaran -> Ukur frekuensi -> Klasifikasikan jenis bunyi -> Bunyikan peringatan audiosonik.');
      setCheckMsg({
        ok: false,
        msg: `Rancangan perlu disesuaikan: ${notes.join(' ')}`,
      });
      playFeedbackChime('hint', state.soundMuted);
    }
  };

  const handleNext = () => {
    if (
      !state.stage5.infraSensorChoice ||
      !state.stage5.ultraSensorChoice ||
      !state.stage5.audioAlertChoice ||
      state.stage5.designReason.trim().length < 10 ||
      state.stage5.designPrediction.trim().length < 10
    ) {
      setErrorMsg('Lengkapi ketiga pilihan perangkat bunyi, alasan rancangan, dan prediksi hasil uji sebelum melanjutkan.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      <section aria-label="Tantangan Rekayasa Desa" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#EDF5EE] p-2.5 text-[#15803D] shrink-0">
            <Wrench className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#166534]">Misi 5 · Teknologi & Rekayasa (Engineering)</p>
            <h2 className="text-2xl font-bold text-[#14532D]">
              Rancang Pos Pemantau Gelombang & Bunyi Desa Sumberjambe
            </h2>
            <p className="text-sm text-[#334155] mt-1">
              Desa Sumberjambe ingin membangun pos pemantau alam untuk mendeteksi getaran tanah dini, memantau aktivitas kelelawar di kebun kopi, serta memberi peringatan suara kepada warga. Bantu susun rancangannya!
            </p>
          </div>
        </div>

        {/* Bagian A: Pemilihan Sensor & Pengeras Bunyi */}
        <div className="rounded-xl border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-4">
          <h3 className="text-base font-bold text-[#14532D]">Bagian A — Pemilihan Perangkat Berdasarkan Frekuensi Bunyi</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="sensor-infra" className="block text-sm font-semibold text-[#1E293B]">
                1. Sensor deteksi getaran tanah dini (8–15 Hz):
              </label>
              <select
                id="sensor-infra"
                value={state.stage5.infraSensorChoice}
                onChange={(e) => {
                  onUpdateStage5({ infraSensorChoice: e.target.value });
                  setCheckMsg(null);
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
              >
                <option value="">-- Pilih sensor --</option>
                <option value="infrasonik_seismik">Sensor Infrasonik (&lt; 20 Hz)</option>
                <option value="audiosonik_mikrofon">Mikrofon Audiosonik (20–20.000 Hz)</option>
                <option value="ultrasonik_medis">Transduser Ultrasonik (&gt; 20.000 Hz)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sensor-ultra" className="block text-sm font-semibold text-[#1E293B]">
                2. Sensor jarak pantul & kelelawar kebun (35–45 kHz):
              </label>
              <select
                id="sensor-ultra"
                value={state.stage5.ultraSensorChoice}
                onChange={(e) => {
                  onUpdateStage5({ ultraSensorChoice: e.target.value });
                  setCheckMsg(null);
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
              >
                <option value="">-- Pilih sensor --</option>
                <option value="infrasonik_seismik">Sensor Infrasonik (&lt; 20 Hz)</option>
                <option value="audiosonik_mikrofon">Mikrofon Audiosonik (20–20.000 Hz)</option>
                <option value="ultrasonik_ekolokasi">Sensor Ultrasonik (&gt; 20.000 Hz)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="sensor-audio" className="block text-sm font-semibold text-[#1E293B]">
                3. Pengeras suara pengumuman agar terdengar warga (800 Hz):
              </label>
              <select
                id="sensor-audio"
                value={state.stage5.audioAlertChoice}
                onChange={(e) => {
                  onUpdateStage5({ audioAlertChoice: e.target.value });
                  setCheckMsg(null);
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
              >
                <option value="">-- Pilih perangkat --</option>
                <option value="infrasonik_speaker">Pemancar Infrasonik (10 Hz)</option>
                <option value="audiosonik_sirene">Pengeras Suara Audiosonik (20–20.000 Hz)</option>
                <option value="ultrasonik_speaker">Pemancar Ultrasonik (40.000 Hz)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bagian B: Urutan Alur Kerja Sistem */}
        <div className="rounded-xl border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-3">
          <h3 className="text-base font-bold text-[#14532D]">
            Bagian B — Urutkan Alur Kerja Pos Pemantau Gelombang Bunyi
          </h3>
          <p className="text-xs sm:text-sm text-[#475569]">
            Gunakan tombol <strong>Naik</strong> atau <strong>Turun</strong> untuk menyusun urutan kerja sistem dari awal hingga akhir.
          </p>

          <ol className="space-y-2">
            {state.stage5.systemSequence.map((stepId, index) => {
              const info = MPI_CONFIG.misi5Rekayasa.urutanBenarSistem.find((s) => s.id === stepId);
              const cleanLabel = info ? info.label.replace(/^\d+\.\s*/, '') : stepId;
              return (
                <li
                  key={stepId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#CBD9C7] bg-white p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#EDF5EE] font-mono-tabular text-xs font-bold text-[#14532D]">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-[#1E293B]">{cleanLabel}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveStep(index, -1)}
                      aria-label={`Pindahkan ${cleanLabel} ke atas`}
                      className="inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-2 text-[#1E293B] hover:bg-[#E2E8F0] disabled:opacity-40 min-h-[40px] min-w-[40px]"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === state.stage5.systemSequence.length - 1}
                      onClick={() => moveStep(index, 1)}
                      aria-label={`Pindahkan ${cleanLabel} ke bawah`}
                      className="inline-flex items-center justify-center rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-2 text-[#1E293B] hover:bg-[#E2E8F0] disabled:opacity-40 min-h-[40px] min-w-[40px]"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={handleValidateDesign}
            className="rounded-lg bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1] min-h-[44px]"
          >
            Uji Kelayakan Rancangan
          </button>

          {checkMsg && (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-lg border p-3 text-sm font-medium ${
                checkMsg.ok
                  ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                  : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
              }`}
            >
              {checkMsg.ok ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{checkMsg.msg}</span>
            </div>
          )}
        </div>
      </section>

      <ProfesorCilik
        mood="curious"
        message="Ingat! Sensor harus sesuai dengan rentang frekuensi sumber bunyinya, sedangkan suara peringatan untuk telinga manusia wajib berada di zona Audiosonik."
        hint1="8–15 Hz = Infrasonik; 35–45 kHz (35.000–45.000 Hz) = Ultrasonik; 800 Hz = Audiosonik."
        hint2="Alat harus menangkap getaran dulu, mengukur frekuensinya, mengelompokkan jenis bunyi, baru membunyikan suara peringatan."
        showHints={true}
      />

      <section aria-label="Alasan dan Prediksi Rancangan" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="design-reason" className="block text-sm font-semibold text-[#1E293B]">
            Alasan Ilmiah Rancanganmu <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="design-reason"
            rows={2}
            value={state.stage5.designReason}
            onChange={(e) => onUpdateStage5({ designReason: e.target.value })}
            placeholder="Jelaskan mengapa memilih masing-masing sensor dan pengeras suara pada rentang frekuensi tersebut..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="design-pred" className="block text-sm font-semibold text-[#1E293B]">
            Prediksi Hasil Uji Alat di Desa Sumberjambe <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="design-pred"
            rows={2}
            value={state.stage5.designPrediction}
            onChange={(e) => onUpdateStage5({ designPrediction: e.target.value })}
            placeholder="Contoh: Pos dapat mendeteksi getaran gempa mikro sebelum terasa warga dan menyiarkan peringatan audiosonik yang jelas terdengar..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm"
          />
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4ECE2]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD9C7] bg-[#F7FAF6] px-4 py-2.5 text-sm font-semibold text-[#1A261C] hover:bg-[#EDF5EE] min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] min-h-[44px]"
          >
            <span>Lanjut Simpulkan (Misi 6)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
