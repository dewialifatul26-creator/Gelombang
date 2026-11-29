import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';
import { playFeedbackChime } from '../../utils/soundFx';

interface Stage2ConceptProps {
  state: MPIState;
  onUpdateStage2: (patch: Partial<MPIState['stage2']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

type ConceptTab = 'gelombang' | 'spektrum' | 'medium';

export const Stage2Concept: React.FC<Stage2ConceptProps> = ({
  state,
  onUpdateStage2,
  onBack,
  onCompleteStage,
}) => {
  const [activeTab, setActiveTab] = React.useState<ConceptTab>('gelombang');
  const [waveTypeView, setWaveTypeView] = React.useState<'transversal' | 'longitudinal'>('transversal');
  const [feedback, setFeedback] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSelectTab = (tab: ConceptTab) => {
    setActiveTab(tab);
    if (!state.stage2.visitedTabs.includes(tab)) {
      onUpdateStage2({ visitedTabs: [...state.stage2.visitedTabs, tab] });
    }
  };

  const handleCheckQuiz = () => {
    const soundItems = MPI_CONFIG.misi2Kuis.bunyiItems;

    const allAnswered = soundItems.every((item) => Boolean(state.stage2.soundMatching[item.id]));

    if (!allAnswered) {
      setFeedback({
        ok: false,
        msg: 'Pilih jawaban untuk semua 5 pernyataan menjodohkan jenis bunyi terlebih dahulu ya!',
      });
      playFeedbackChime('hint', state.soundMuted);
      return;
    }

    const soundCorrect = soundItems.every(
      (item) => state.stage2.soundMatching[item.id] === item.jawabanBenar
    );

    if (soundCorrect) {
      onUpdateStage2({ quizChecked: true, quizPassed: true });
      setFeedback({
        ok: true,
        msg: 'Hebat! Semua 5 klasifikasi jenis bunyi berdasarkan frekuensinya sudah tepat. Kamu siap masuk Lab Maya!',
      });
      setErrorMsg('');
      playFeedbackChime('success', state.soundMuted);
    } else {
      onUpdateStage2({ quizChecked: true, quizPassed: false });
      setFeedback({
        ok: false,
        msg: 'Masih ada pasangan yang keliru. Cek kembali batas frekuensi: Infrasonik (<20 Hz), Audiosonik (20–20.000 Hz), dan Ultrasonik (>20.000 Hz).',
      });
      playFeedbackChime('hint', state.soundMuted);
    }
  };

  const handleNext = () => {
    if (!state.stage2.quizPassed) {
      setErrorMsg('Selesaikan dan periksa kuis menjodohkan jenis bunyi hingga semua tepat sebelum masuk ke Lab Maya.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs Materi */}
      <section aria-label="Materi Konsep Gelombang dan Bunyi" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#166534]">Misi 2 · Bekal Pengetahuan Ilmiah</p>
            <h2 className="text-2xl font-bold text-[#14532D]">Pelajari Konsep Gelombang & Jenis Bunyi</h2>
          </div>

          <div role="tablist" aria-label="Pilihan Materi Konsep" className="flex flex-wrap gap-1.5 rounded-lg bg-[#EDF5EE] p-1">
            {[
              { id: 'gelombang' as ConceptTab, label: '1. Anatomi Gelombang' },
              { id: 'spektrum' as ConceptTab, label: '2. Jenis Bunyi (Hz)' },
              { id: 'medium' as ConceptTab, label: '3. Medium & Cepat Rambat' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => handleSelectTab(tab.id)}
                className={`rounded-md px-3 py-2 text-xs sm:text-sm font-semibold transition-colors min-h-[40px] whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-[#15803D] text-white'
                    : 'text-[#1E293B] hover:bg-[#DCFCE7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Anatomi Gelombang */}
        {activeTab === 'gelombang' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#334155]">
                <strong>Gelombang</strong> adalah getaran yang merambat membawa energi tanpa memindahkan partikel medium secara permanen.
              </p>
              <div className="flex items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
                <button
                  type="button"
                  onClick={() => setWaveTypeView('transversal')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold min-h-[36px] ${
                    waveTypeView === 'transversal' ? 'bg-white text-[#0369A1] shadow-sm' : 'text-[#475569]'
                  }`}
                >
                  Transversal (Tali/Air)
                </button>
                <button
                  type="button"
                  onClick={() => setWaveTypeView('longitudinal')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold min-h-[36px] ${
                    waveTypeView === 'longitudinal' ? 'bg-white text-[#15803D] shadow-sm' : 'text-[#475569]'
                  }`}
                >
                  Longitudinal (Bunyi)
                </button>
              </div>
            </div>

            {/* Diagram SVG Interaktif */}
            <div className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-4">
              {waveTypeView === 'transversal' ? (
                <svg viewBox="0 0 600 175" className="w-full h-auto" role="img" aria-label="Diagram gelombang transversal dengan panjang gelombang lambda dan amplitudo A">
                  <line x1="30" y1="90" x2="570" y2="90" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" />
                  <path
                    d="M 40 90 Q 95 20, 150 90 T 260 90 T 370 90 T 480 90 T 560 90"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="3.5"
                  />
                  <line x1="95" y1="90" x2="95" y2="55" stroke="#D97706" strokeWidth="2.5" />
                  <text x="103" y="75" fill="#B45309" fontSize="12" fontWeight="700">Amplitudo (A)</text>
                  <line x1="95" y1="36" x2="315" y2="36" stroke="#15803D" strokeWidth="2" />
                  <circle cx="95" cy="55" r="4.5" fill="#15803D" />
                  <circle cx="315" cy="55" r="4.5" fill="#15803D" />
                  <text x="205" y="28" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">
                    1 Panjang Gelombang (λ)
                  </text>
                  <text x="205" y="148" textAnchor="middle" fill="#334155" fontSize="12">
                    Arah getar tegak lurus arah rambat (terdiri atas bukit & lembah)
                  </text>
                </svg>
              ) : (
                <svg viewBox="0 0 600 175" className="w-full h-auto" role="img" aria-label="Diagram gelombang longitudinal bunyi dengan rapatan dan renggangan">
                  {[45, 55, 65, 75, 110, 145, 180, 190, 200, 210, 245, 280, 315, 325, 335, 345, 380, 415, 450, 460, 470, 480, 515, 550].map(
                    (xPos, idx) => (
                      <line
                        key={idx}
                        x1={xPos}
                        y1="52"
                        x2={xPos}
                        y2="112"
                        stroke={xPos % 135 < 80 ? '#15803D' : '#0284C7'}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    )
                  )}
                  <text x="60" y="38" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">Rapatan</text>
                  <text x="130" y="38" textAnchor="middle" fill="#0369A1" fontSize="12" fontWeight="700">Renggangan</text>
                  <text x="195" y="38" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">Rapatan</text>
                  <line x1="60" y1="128" x2="195" y2="128" stroke="#15803D" strokeWidth="2" />
                  <text x="128" y="146" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">
                    1 Panjang Gelombang (λ)
                  </text>
                  <text x="410" y="146" textAnchor="middle" fill="#334155" fontSize="12">
                    Bunyi adalah gelombang longitudinal (sejajar arah rambat)
                  </text>
                </svg>
              )}
            </div>

            {/* Kartu Rumus Utama */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#DCE6D9] bg-[#FFFFFF] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#166534]">Frekuensi (f) & Periode (T)</p>
                <p className="font-mono-tabular text-base font-bold text-[#0F172A]">f = n / t &nbsp;·&nbsp; T = 1 / f</p>
                <p className="text-xs text-[#475569]">Frekuensi (Hz) = jumlah gelombang per detik. Periode (s) = waktu 1 gelombang.</p>
              </div>
              <div className="rounded-lg border border-[#DCE6D9] bg-[#FFFFFF] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#0369A1]">Cepat Rambat Gelombang (v)</p>
                <p className="font-mono-tabular text-base font-bold text-[#0F172A]">v = λ × f</p>
                <p className="text-xs text-[#475569]">v dalam m/s, λ (panjang gelombang) dalam meter, dan f dalam Hertz (Hz).</p>
              </div>
              <div className="rounded-lg border border-[#DCE6D9] bg-[#FFFFFF] p-3.5 space-y-1">
                <p className="text-xs font-semibold text-[#B45309]">Amplitudo (A)</p>
                <p className="text-sm font-bold text-[#0F172A]">Kuat / Lemahnya Bunyi</p>
                <p className="text-xs text-[#475569]">Simpangan maksimum menentukan energi gelombang dan keras-lemahnya suara.</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Klasifikasi Frekuensi Bunyi */}
        {activeTab === 'spektrum' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.values(MPI_CONFIG.simulasiGelombang.zonaBunyi).map((zona) => (
              <div
                key={zona.id}
                className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-4 space-y-2"
              >
                <p className="text-xs font-semibold text-[#166534] font-mono-tabular">{zona.rentang}</p>
                <h3 className="text-lg font-bold text-[#14532D]">{zona.nama}</h3>
                <p className="text-xs font-semibold text-[#0369A1]">{zona.indikator}</p>
                <p className="text-sm text-[#334155] leading-relaxed">{zona.contoh}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Medium & Cepat Rambat Gelombang Bunyi */}
        {activeTab === 'medium' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.values(MPI_CONFIG.simulasiGelombang.mediums).map((med) => (
              <div key={med.id} className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#0369A1] font-mono-tabular">
                  v = {med.cepatRambatMs.toLocaleString('id-ID')} m/s
                </p>
                <h3 className="text-base font-bold text-[#14532D]">{med.nama}</h3>
                <p className="text-xs text-[#334155] leading-relaxed">{med.deskripsi}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <ProfesorCilik
        mood="curious"
        message="Pastikan kamu sudah melihat ketiga tab konsep gelombang di atas, lalu pasangkan setiap fenomena bunyi di bawah ini berdasarkan frekuensinya!"
        hint1="Jika frekuensi kurang dari 20 Hz -> Infrasonik; 20–20.000 Hz -> Audiosonik; lebih dari 20.000 Hz -> Ultrasonik."
        hint2="Suara seruling (520 Hz) dan jangkrik (4.200 Hz) masih masuk rentang pendengaran manusia (Audiosonik)."
        showHints={true}
      />

      {/* Mini-Kuis Menjodohkan */}
      <section aria-label="Kuis Menjodohkan Konsep" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <h3 className="text-lg font-bold text-[#14532D]">Uji Pemahaman: Kelompokkan Jenis Bunyi Berdasarkan Frekuensi</h3>

        <div className="space-y-3.5">
          {MPI_CONFIG.misi2Kuis.bunyiItems.map((item) => (
            <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
              <label htmlFor={`match-${item.id}`} className="text-sm text-[#1E293B] flex-1">
                {item.pernyataan}
              </label>
              <select
                id={`match-${item.id}`}
                value={state.stage2.soundMatching[item.id] || ''}
                onChange={(e) =>
                  onUpdateStage2({
                    soundMatching: { ...state.stage2.soundMatching, [item.id]: e.target.value },
                    quizPassed: false,
                  })
                }
                className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-medium text-[#0F172A] min-h-[44px] sm:w-56"
              >
                <option value="">-- Pilih jenis bunyi --</option>
                <option value="infrasonik">Infrasonik (&lt; 20 Hz)</option>
                <option value="audiosonik">Audiosonik (20–20.000 Hz)</option>
                <option value="ultrasonik">Ultrasonik (&gt; 20.000 Hz)</option>
              </select>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCheckQuiz}
            className="rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1] min-h-[44px]"
          >
            Periksa Jawaban Konsep
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-lg border p-3.5 text-sm font-medium ${
              feedback.ok
                ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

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
            <span>Masuk Lab Maya (Misi 3)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
