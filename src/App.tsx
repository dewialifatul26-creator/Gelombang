import React from 'react';
import { Volume2, VolumeX, Type, RotateCcw, BookOpen } from 'lucide-react';
import { MPI_CONFIG } from './config/mpiConfig';
import { FontScaleMode, MPIState } from './types/mpiTypes';
import {
  clearMPIState,
  createInitialMPIState,
  loadMPIState,
  saveMPIState,
} from './utils/stateStorage';
import { playFeedbackChime } from './utils/soundFx';
import { MissionStepper } from './components/MissionStepper';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { Stage0Intro } from './components/stages/Stage0Intro';
import { Stage1Problem } from './components/stages/Stage1Problem';
import { Stage2Concept } from './components/stages/Stage2Concept';
import { Stage3VirtualLab } from './components/stages/Stage3VirtualLab';
import { Stage4DataAnalysis } from './components/stages/Stage4DataAnalysis';
import { Stage5Engineering } from './components/stages/Stage5Engineering';
import { Stage6Conclusion } from './components/stages/Stage6Conclusion';
import { Stage7Evaluation } from './components/stages/Stage7Evaluation';
import { Stage8Summary } from './components/stages/Stage8Summary';

export default function App() {
  const [state, setState] = React.useState<MPIState>(() => loadMPIState());
  const [chartDataUrl, setChartDataUrl] = React.useState<string | null>(null);
  const [teacherModalOpen, setTeacherModalOpen] = React.useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = React.useState(false);
  const [celebrationBanner, setCelebrationBanner] = React.useState<string | null>(null);

  // Simpan otomatis ke localStorage setiap perubahan state
  React.useEffect(() => {
    saveMPIState(state);
  }, [state]);

  // Terapkan skala ukuran teks aksesibilitas pada root CSS variable
  React.useEffect(() => {
    const scaleMap: Record<FontScaleMode, string> = {
      normal: '1',
      large: '1.1',
      xlarge: '1.2',
    };
    document.documentElement.style.setProperty('--user-font-scale', scaleMap[state.fontScale]);
  }, [state.fontScale]);

  const completeAndAdvance = (stageJustFinished: number, bonusPoints = 40) => {
    const badgeKey = String(stageJustFinished);
    const alreadyEarned = state.earnedBadges.includes(badgeKey);
    const nextStage = Math.min(8, stageJustFinished + 1);
    const tahapMeta = MPI_CONFIG.tahapList.find((t) => t.id === stageJustFinished);

    setState((prev) => ({
      ...prev,
      currentStage: nextStage,
      maxUnlockedStage: Math.max(prev.maxUnlockedStage, nextStage),
      points: alreadyEarned ? prev.points : prev.points + bonusPoints,
      earnedBadges: alreadyEarned ? prev.earnedBadges : [...prev.earnedBadges, badgeKey],
    }));

    if (!alreadyEarned && tahapMeta) {
      playFeedbackChime('success', state.soundMuted);
      setCelebrationBanner(`Lencana "${tahapMeta.badge}" terbuka! +${bonusPoints} Poin`);
      window.setTimeout(() => setCelebrationBanner(null), 3200);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStage = (stageId: number) => {
    setState((prev) => ({ ...prev, currentStage: stageId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmReset = () => {
    clearMPIState();
    setState(createInitialMPIState());
    setChartDataUrl(null);
    setConfirmResetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F4] text-[#1A261C]">
      {/* Top Bar Contract: 1-row, 3-zone */}
      <header className="border-b border-[#D5E0D2] bg-[#FFFFFF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => goToStage(0)}
            className="font-display text-lg font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0 text-left"
          >
            Lab Alam Sumberjambe
          </button>

          {/* Zone 2: Concise Nav Links */}
          <nav aria-label="Menu Utama" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#334155]">
            <button
              type="button"
              onClick={() => goToStage(0)}
              className="hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0"
            >
              Peta Misi
            </button>
            <button
              type="button"
              onClick={() => state.maxUnlockedStage >= 3 && goToStage(3)}
              disabled={state.maxUnlockedStage < 3}
              className="hover:text-[#15803D] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Lab Maya
            </button>
            <button
              type="button"
              onClick={() => state.maxUnlockedStage >= 8 && goToStage(8)}
              disabled={state.maxUnlockedStage < 8}
              className="hover:text-[#15803D] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0"
            >
              Rekap PDF
            </button>
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0"
            >
              Panduan Guru
            </button>
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="md:hidden inline-flex items-center gap-1.5 rounded-lg border border-[#CBD9C7] bg-[#F7FAF6] px-3 py-2 text-xs font-semibold text-[#14532D] whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guru</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mulai Ulang</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Accessibility & Status Toolbar */}
      <div className="border-b border-[#E3ECE0] bg-[#FAFDF9]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#4A5D4D] font-medium">
            <span>{MPI_CONFIG.identitas.sekolah}</span>
            <span aria-hidden="true"> · </span>
            <span>{MPI_CONFIG.identitas.mapel} {MPI_CONFIG.identitas.jenjang}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-semibold text-[#15803D] font-mono-tabular">{state.points} Poin</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Kontrol Ukuran Teks Aksesibilitas */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#D5E0D2] bg-white p-0.5" role="group" aria-label="Pengaturan Ukuran Teks">
              <span className="px-2 text-xs text-[#4A5D4D] inline-flex items-center gap-1">
                <Type className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Teks:</span>
              </span>
              {(
                [
                  { id: 'normal', label: 'A' },
                  { id: 'large', label: 'A+' },
                  { id: 'xlarge', label: 'A++' },
                ] as { id: FontScaleMode; label: string }[]
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, fontScale: sz.id }))}
                  aria-pressed={state.fontScale === sz.id}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold min-h-[34px] ${
                    state.fontScale === sz.id
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#334155] hover:bg-[#EDF5EE]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>

            {/* Tombol Bisukan Suara */}
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))}
              aria-pressed={state.soundMuted}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5E0D2] bg-white px-3 py-1.5 text-xs font-semibold text-[#1E293B] hover:bg-[#EDF5EE] min-h-[36px]"
            >
              {state.soundMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#991B1B]" aria-hidden="true" />
                  <span>Suara Bisu</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Suara Aktif</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Konten Utama */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 space-y-6">
        <MissionStepper
          currentStage={state.currentStage}
          maxUnlockedStage={state.maxUnlockedStage}
          earnedBadges={state.earnedBadges}
          onSelectStage={goToStage}
        />

        {celebrationBanner && (
          <div
            role="status"
            className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-sm font-bold text-[#14532D] text-center"
          >
            {celebrationBanner}
          </div>
        )}

        {state.currentStage === 0 && (
          <Stage0Intro
            state={state}
            onUpdateStudent={(patch) =>
              setState((prev) => ({ ...prev, student: { ...prev.student, ...patch } }))
            }
            onCompleteStage={() => completeAndAdvance(0, 30)}
          />
        )}

        {state.currentStage === 1 && (
          <Stage1Problem
            state={state}
            onUpdateStage1={(patch) =>
              setState((prev) => ({ ...prev, stage1: { ...prev.stage1, ...patch } }))
            }
            onBack={() => goToStage(0)}
            onCompleteStage={() => completeAndAdvance(1, 40)}
          />
        )}

        {state.currentStage === 2 && (
          <Stage2Concept
            state={state}
            onUpdateStage2={(patch) =>
              setState((prev) => ({ ...prev, stage2: { ...prev.stage2, ...patch } }))
            }
            onBack={() => goToStage(1)}
            onCompleteStage={() => completeAndAdvance(2, 50)}
          />
        )}

        {state.currentStage === 3 && (
          <Stage3VirtualLab
            state={state}
            onUpdateStage3={(patch) =>
              setState((prev) => ({ ...prev, stage3: { ...prev.stage3, ...patch } }))
            }
            onBack={() => goToStage(2)}
            onCompleteStage={() => completeAndAdvance(3, 70)}
          />
        )}

        {state.currentStage === 4 && (
          <Stage4DataAnalysis
            state={state}
            onUpdateStage4={(patch) =>
              setState((prev) => ({ ...prev, stage4: { ...prev.stage4, ...patch } }))
            }
            onSaveChartImage={setChartDataUrl}
            onBack={() => goToStage(3)}
            onCompleteStage={() => completeAndAdvance(4, 50)}
          />
        )}

        {state.currentStage === 5 && (
          <Stage5Engineering
            state={state}
            onUpdateStage5={(patch) =>
              setState((prev) => ({ ...prev, stage5: { ...prev.stage5, ...patch } }))
            }
            onBack={() => goToStage(4)}
            onCompleteStage={() => completeAndAdvance(5, 50)}
          />
        )}

        {state.currentStage === 6 && (
          <Stage6Conclusion
            state={state}
            onUpdateStage6={(patch) =>
              setState((prev) => ({ ...prev, stage6: { ...prev.stage6, ...patch } }))
            }
            onBack={() => goToStage(5)}
            onCompleteStage={() => completeAndAdvance(6, 40)}
          />
        )}

        {state.currentStage === 7 && (
          <Stage7Evaluation
            state={state}
            onUpdateStage7={(patch) =>
              setState((prev) => ({ ...prev, stage7: { ...prev.stage7, ...patch } }))
            }
            onBack={() => goToStage(6)}
            onCompleteStage={() => completeAndAdvance(7, 60)}
          />
        )}

        {state.currentStage === 8 && (
          <Stage8Summary
            state={state}
            chartDataUrl={chartDataUrl}
            onBack={() => goToStage(7)}
            onRequestReset={() => setConfirmResetOpen(true)}
          />
        )}
      </main>

      {/* Footer sederhana */}
      <footer className="border-t border-[#D5E0D2] bg-[#FFFFFF] py-4 mt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5D4D]">
          <span>
            {MPI_CONFIG.identitas.sekolah} · Media Pembelajaran Interaktif {MPI_CONFIG.identitas.mapel} Kelas 8
          </span>
          <button
            type="button"
            onClick={() => setTeacherModalOpen(true)}
            className="font-semibold text-[#15803D] hover:underline"
          >
            Buka Panduan Guru & Unduh 1-File HTML
          </button>
        </div>
      </footer>

      {/* Modal Panduan Guru */}
      <TeacherGuideModal open={teacherModalOpen} onClose={() => setTeacherModalOpen(false)} />

      {/* Modal Konfirmasi Mulai Ulang */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#CBD9C7] bg-white p-5 space-y-4 shadow-xl">
            <h2 id="reset-dialog-title" className="text-lg font-bold text-[#14532D]">
              Mulai Ulang Petualangan?
            </h2>
            <p className="text-sm text-[#334155]">
              Semua isian, rekaman data simulasi, dan skor yang tersimpan di perangkat ini akan dihapus agar kamu bisa mengulang dari Tahap 0.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC] min-h-[40px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#991B1B] min-h-[40px]"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
