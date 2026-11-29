import React from 'react';
import { ArrowLeft, ArrowRight, BookCheck } from 'lucide-react';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';

interface Stage6ConclusionProps {
  state: MPIState;
  onUpdateStage6: (patch: Partial<MPIState['stage6']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

export const Stage6Conclusion: React.FC<Stage6ConclusionProps> = ({
  state,
  onUpdateStage6,
  onBack,
  onCompleteStage,
}) => {
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleNext = () => {
    if (
      !state.stage6.hypothesisStatus ||
      state.stage6.finalConclusion.trim().length < 12 ||
      state.stage6.dailyLifeExample.trim().length < 8 ||
      state.stage6.reflectionNote.trim().length < 8
    ) {
      setErrorMsg('Lengkapi evaluasi hipotesis, kesimpulan akhir, contoh sehari-hari, dan refleksi dirimu.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      <section aria-label="Perbandingan Dugaan Awal" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-lg font-bold text-[#14532D]">
          <BookCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2>Misi 6 · Simpulkan & Refleksi Diri</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#166534]">Dugaan Awalmu (Jenis Bunyi & Frekuensi) di Misi 1:</p>
            <p className="text-sm text-[#1E293B]">{state.stage1.soundHypothesis || '-'}</p>
          </div>
          <div className="rounded-lg border border-[#DCE6D9] bg-[#F7FAF6] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#166534]">Dugaan Awalmu (Pengaruh Medium Gelombang) di Misi 1:</p>
            <p className="text-sm text-[#1E293B]">{state.stage1.mediumHypothesis || '-'}</p>
          </div>
        </div>
      </section>

      <ProfesorCilik
        mood="happy"
        message="Bandingkan dugaan awalmu tadi dengan hasil eksperimen Lab Maya Gelombang! Tidak masalah jika dugaan awal perlu diperbaiki—itulah cara sains menemukan kebenaran."
      />

      <section aria-label="Form Kesimpulan dan Refleksi" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#1E293B]">
            1. Setelah melakukan Lab Maya, bagaimana kondisi dugaan awalmu? <span className="text-[#B91C1C]">*</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'terbukti', label: 'Terbukti sesuai eksperimen' },
              { id: 'sebagian', label: 'Terbukti sebagian' },
              { id: 'revisi', label: 'Perlu direvisi / diperbaiki' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onUpdateStage6({
                    hypothesisStatus: opt.id as MPIState['stage6']['hypothesisStatus'],
                  })
                }
                className={`rounded-lg border px-3.5 py-2.5 text-sm font-semibold text-left transition-colors min-h-[44px] ${
                  state.stage6.hypothesisStatus === opt.id
                    ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="final-conclusion" className="block text-sm font-semibold text-[#1E293B]">
            2. Tuliskan Kesimpulan Akhir (tentang besaran gelombang, medium perambatan, & 3 jenis bunyi berdasarkan frekuensi) <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="final-conclusion"
            rows={3}
            value={state.stage6.finalConclusion}
            onChange={(e) => onUpdateStage6({ finalConclusion: e.target.value })}
            placeholder="Contoh: Bunyi dibedakan menjadi infrasonik (<20 Hz), audiosonik (20-20.000 Hz), dan ultrasonik (>20.000 Hz). Cepat rambat gelombang paling tinggi pada zat padat..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="daily-life" className="block text-sm font-semibold text-[#1E293B]">
            3. Berikan 1 contoh penerapan gelombang atau jenis bunyi di rumah/desamu <span className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="daily-life"
            type="text"
            value={state.stage6.dailyLifeExample}
            onChange={(e) => onUpdateStage6({ dailyLifeExample: e.target.value })}
            placeholder="Contoh: Kentongan bambu menghasilkan bunyi audiosonik, sedangkan kelelawar memanfaatkan ultrasonik."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#1E293B]">
            4. Seberapa paham kamu setelah menyelesaikan Misi 1–6?
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              { val: 1, label: '1 · Masih perlu belajar lagi' },
              { val: 2, label: '2 · Cukup paham' },
              { val: 3, label: '3 · Paham dengan baik' },
              { val: 4, label: '4 · Sangat paham & siap uji' },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                onClick={() => onUpdateStage6({ selfConfidence: item.val })}
                className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold min-h-[40px] ${
                  state.stage6.selfConfidence === item.val
                    ? 'border-[#0284C7] bg-[#E0F2FE] text-[#075985]'
                    : 'border-[#CBD5E1] bg-white text-[#334155]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reflection-note" className="block text-sm font-semibold text-[#1E293B]">
            5. Refleksi Diri: Bagian mana yang paling menarik dan bagian mana yang masih ingin kamu pelajari? <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="reflection-note"
            rows={2}
            value={state.stage6.reflectionNote}
            onChange={(e) => onUpdateStage6({ reflectionNote: e.target.value })}
            placeholder="Contoh: Bagian paling menarik adalah melihat gerak partikel medium di Lab Maya saat frekuensi diubah..."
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
            <span>Lanjut Evaluasi Akhir (Misi 7)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
