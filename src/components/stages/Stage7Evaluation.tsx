import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Lightbulb, ClipboardCheck } from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';
import { playFeedbackChime } from '../../utils/soundFx';

interface Stage7EvaluationProps {
  state: MPIState;
  onUpdateStage7: (patch: Partial<MPIState['stage7']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

export const Stage7Evaluation: React.FC<Stage7EvaluationProps> = ({
  state,
  onUpdateStage7,
  onBack,
  onCompleteStage,
}) => {
  const [hintShown, setHintShown] = React.useState<{ [qId: string]: number }>({});
  const [errorMsg, setErrorMsg] = React.useState('');

  const handleSelectOption = (qId: string, optionIdx: number) => {
    if (state.stage7.submitted) return;
    onUpdateStage7({
      answers: { ...state.stage7.answers, [qId]: optionIdx },
    });
  };

  const handleSubmitEval = () => {
    const questions = MPI_CONFIG.soalEvaluasi;
    const allAnswered = questions.every((q) => typeof state.stage7.answers[q.id] === 'number');
    if (!allAnswered) {
      setErrorMsg('Jawablah seluruh 5 soal evaluasi terlebih dahulu sebelum memeriksa skor!');
      return;
    }

    let correctCount = 0;
    questions.forEach((q) => {
      if (state.stage7.answers[q.id] === q.jawabanBenar) {
        correctCount += 1;
      }
    });

    const finalScore = Math.round((correctCount / questions.length) * 100);
    onUpdateStage7({ submitted: true, score: finalScore });
    setErrorMsg('');
    playFeedbackChime(finalScore >= 60 ? 'success' : 'hint', state.soundMuted);
  };

  const toggleHint = (qId: string) => {
    const curr = hintShown[qId] || 0;
    setHintShown({ ...hintShown, [qId]: Math.min(2, curr + 1) });
  };

  return (
    <div className="space-y-6">
      <ProfesorCilik
        mood={state.stage7.submitted ? 'celebrate' : 'thinking'}
        message={
          state.stage7.submitted
            ? `Skor evaluasimu adalah ${state.stage7.score}/100! Baca penjelasan di setiap soal agar pemahamanmu tentang gelombang makin kokoh.`
            : 'Saatnya menguji pemahamanmu lewat 5 soal kontekstual tentang gelombang dan jenis bunyi. Jika ragu sebelum menjawab, kamu boleh membuka Petunjuk bertingkat pada setiap soal!'
        }
      />

      <section aria-label="Evaluasi Pemahaman" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4ECE2] pb-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
            <div>
              <p className="text-xs font-medium text-[#166534]">Misi 7 · Evaluasi Pemahaman</p>
              <h2 className="text-2xl font-bold text-[#14532D]">Uji Kompetensi Gelombang & Jenis Bunyi</h2>
            </div>
          </div>

          {state.stage7.submitted && (
            <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2 text-right">
              <p className="text-xs font-medium text-[#166534]">Skor Akhir</p>
              <p className="font-mono-tabular text-2xl font-bold text-[#14532D]">{state.stage7.score} / 100</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {MPI_CONFIG.soalEvaluasi.map((q, qIdx) => {
            const chosen = state.stage7.answers[q.id];
            const isCorrect = chosen === q.jawabanBenar;
            const currentHint = hintShown[q.id] || 0;

            return (
              <article key={q.id} className="rounded-xl border border-[#DCE6D9] bg-[#F9FBF8] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0369A1]">
                    Soal {qIdx + 1} · {q.kategori}
                  </span>
                  {!state.stage7.submitted && (
                    <button
                      type="button"
                      onClick={() => toggleHint(q.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#FCD34D] bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] min-h-[34px]"
                    >
                      <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{currentHint === 0 ? 'Petunjuk 1' : currentHint === 1 ? 'Petunjuk 2' : 'Petunjuk Terbuka'}</span>
                    </button>
                  )}
                </div>

                <p className="text-[15px] font-semibold leading-relaxed text-[#0F172A]">{q.pertanyaan}</p>

                {currentHint >= 1 && !state.stage7.submitted && (
                  <p className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2.5 text-xs text-[#78350F]">
                    <strong>Petunjuk 1:</strong> {q.hint1}
                  </p>
                )}
                {currentHint >= 2 && !state.stage7.submitted && (
                  <p className="rounded-lg border border-[#FCD34D] bg-[#FEF3C7] p-2.5 text-xs text-[#78350F]">
                    <strong>Petunjuk 2:</strong> {q.hint2}
                  </p>
                )}

                <div className="space-y-2 pt-1">
                  {q.opsi.map((opsiText, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isAnswerKey = q.jawabanBenar === optIdx;

                    let styleClass = 'border-[#CBD5E1] bg-white text-[#1E293B] hover:bg-[#F1F5F9]';
                    if (state.stage7.submitted) {
                      if (isAnswerKey) {
                        styleClass = 'border-[#15803D] bg-[#F0FDF4] text-[#14532D] font-semibold';
                      } else if (isSelected && !isAnswerKey) {
                        styleClass = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                      }
                    } else if (isSelected) {
                      styleClass = 'border-[#0284C7] bg-[#E0F2FE] text-[#075985] font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={state.stage7.submitted}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors min-h-[44px] ${styleClass}`}
                      >
                        <span>
                          <span className="font-mono-tabular font-bold mr-2">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          {opsiText}
                        </span>
                        {state.stage7.submitted && isAnswerKey && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] shrink-0">
                            <CheckCircle2 className="w-4 h-4" /> Benar
                          </span>
                        )}
                        {state.stage7.submitted && isSelected && !isAnswerKey && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] shrink-0">
                            <XCircle className="w-4 h-4" /> Pilihanmu
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {state.stage7.submitted && (
                  <div
                    className={`rounded-lg border p-3 text-xs sm:text-sm ${
                      isCorrect
                        ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]'
                    }`}
                  >
                    <strong>Pembahasan ({isCorrect ? 'Jawabanmu Tepat' : 'Perlu Dicermati'}): </strong>
                    {q.penjelasan}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#991B1B]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4ECE2]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-[#CBD9C7] bg-[#F7FAF6] px-4 py-2.5 text-sm font-semibold text-[#1A261C] hover:bg-[#EDF5EE] min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          {!state.stage7.submitted ? (
            <button
              type="button"
              onClick={handleSubmitEval}
              className="rounded-lg bg-[#0284C7] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0369A1] min-h-[44px]"
            >
              Periksa & Simpan Skor Evaluasi
            </button>
          ) : (
            <button
              type="button"
              onClick={onCompleteStage}
              className="inline-flex items-center gap-2 rounded-lg bg-[#15803D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] min-h-[44px]"
            >
              <span>Lihat Rekap & Unduh PDF (Tahap 8)</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
