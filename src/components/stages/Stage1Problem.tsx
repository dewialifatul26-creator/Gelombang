import React from 'react';
import { ArrowLeft, ArrowRight, Eye } from 'lucide-react';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';

interface Stage1ProblemProps {
  state: MPIState;
  onUpdateStage1: (patch: Partial<MPIState['stage1']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

export const Stage1Problem: React.FC<Stage1ProblemProps> = ({
  state,
  onUpdateStage1,
  onBack,
  onCompleteStage,
}) => {
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleNext = () => {
    if (
      state.stage1.studentQuestion.trim().length < 8 ||
      state.stage1.soundHypothesis.trim().length < 8 ||
      state.stage1.mediumHypothesis.trim().length < 8
    ) {
      setErrorMsg(
        'Lengkapi pertanyaan penyelidikan dan kedua dugaan awalmu (minimal 1 kalimat singkat per kotak) agar Profesor Cilik bisa membuka Misi 2!'
      );
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#166534]">Misi 1 · Observasi Fenomena Gelombang Pedesaan</p>
          <h2 className="text-2xl font-bold text-[#14532D]">Temukan Masalah di Desa Sumberjambe</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fenomena A: Jenis Bunyi Berdasarkan Frekuensi */}
          <div className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0369A1]">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fenomena 1: Misteri Bunyi di Kebun & Sawah</span>
            </div>
            <p className="text-sm leading-relaxed text-[#1E293B]">
              Pagi hari di Sumberjambe, warga dengan jelas mendengar suara kentongan bambu dan kicau burung. Namun saat senja tiba, kelelawar terbang lincah di kebun kopi tanpa menabrak ranting meski gelap, dan sebelum gempa kecil terjadi, hewan seperti anjing atau burung sering tampak gelisah lebih dulu. Mengapa ada bunyi yang bisa kita dengar dan ada yang tidak?
            </p>
          </div>

          {/* Fenomena B: Perambatan Gelombang di Medium */}
          <div className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Fenomena 2: Ketukan Batang Bambu & Air Sungai</span>
            </div>
            <p className="text-sm leading-relaxed text-[#1E293B]">
              Di saung sawah, ketika seorang teman mengetuk ujung pagar bambu yang panjang sementara kamu menempelkan telinga di ujung lainnya, suara ketukan terasa sampai lebih cepat lewat bambu daripada lewat udara bebas. Mengapa medium memengaruhi cepat rambat gelombang bunyi?
            </p>
          </div>
        </div>
      </div>

      <ProfesorCilik
        mood="thinking"
        message="Jangan takut salah saat menuliskan dugaan awal (hipotesis)! Seorang ilmuwan memulai dari rasa ingin tahu dan dugaan sementara yang nantinya kita uji langsung di Lab Maya Gelombang."
        hint1="Untuk pertanyaan penyelidikan, kamu bisa bertanya tentang batas frekuensi bunyi yang bisa didengar manusia atau pengaruh medium terhadap cepat rambat bunyi."
        hint2="Pada dugaan awal bunyi, coba tebak apa yang membedakan suara kelelawar, kentongan, dan getaran tanah (tinggi-rendahnya frekuensi)."
        showHints={true}
      />

      <section aria-label="Isian Misi 1" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="misi1-question" className="block text-sm font-semibold text-[#1E293B]">
            1. Tuliskan 1 pertanyaan penyelidikanmu dari dua fenomena gelombang di atas <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="misi1-question"
            rows={2}
            value={state.stage1.studentQuestion}
            onChange={(e) => onUpdateStage1({ studentQuestion: e.target.value })}
            placeholder="Contoh: Mengapa manusia tidak dapat mendengar suara kelelawar dan getaran gempa mikro, serta mengapa bunyi merambat lebih cepat di bambu?"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#15803D]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="misi1-sound-hypo" className="block text-sm font-semibold text-[#1E293B]">
            2. Dugaan Awal (Hipotesis) tentang Jenis Bunyi Berdasarkan Frekuensi <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="misi1-sound-hypo"
            rows={2}
            value={state.stage1.soundHypothesis}
            onChange={(e) => onUpdateStage1({ soundHypothesis: e.target.value })}
            placeholder="Contoh: Menurut saya setiap bunyi memiliki frekuensi berbeda; telinga manusia hanya bisa mendengar rentang frekuensi tertentu..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#15803D]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="misi1-med-hypo" className="block text-sm font-semibold text-[#1E293B]">
            3. Dugaan Awal (Hipotesis) tentang Pengaruh Medium Terhadap Perambatan Gelombang <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="misi1-med-hypo"
            rows={2}
            value={state.stage1.mediumHypothesis}
            onChange={(e) => onUpdateStage1({ mediumHypothesis: e.target.value })}
            placeholder="Contoh: Menurut saya bunyi merambat lebih cepat pada benda padat seperti bambu karena partikelnya lebih rapat dibanding udara..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] focus:border-[#15803D]"
          />
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
            <span>Lanjut ke Misi 2</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
