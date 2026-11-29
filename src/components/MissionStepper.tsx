import React from 'react';
import { CheckCircle2, Lock, Compass } from 'lucide-react';
import { MPI_CONFIG } from '../config/mpiConfig';

interface MissionStepperProps {
  currentStage: number;
  maxUnlockedStage: number;
  earnedBadges: string[];
  onSelectStage: (stageId: number) => void;
}

export const MissionStepper: React.FC<MissionStepperProps> = ({
  currentStage,
  maxUnlockedStage,
  earnedBadges,
  onSelectStage,
}) => {
  const totalStages = MPI_CONFIG.tahapList.length;
  const completedCount = earnedBadges.length;
  const progressPercent = Math.round((completedCount / (totalStages - 1)) * 100);

  return (
    <section
      aria-label="Peta Misi dan Progres Belajar"
      className="rounded-xl border border-[#D5E0D2] bg-[#FFFFFF] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#166534]">
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Peta Petualangan Belajar</span>
        </div>
        <div className="text-xs font-medium text-[#4A5D4D] tabular-nums">
          <span>Tahap {currentStage + 1} dari {totalStages}</span>
          <span aria-hidden="true"> · </span>
          <span>Lencana: {completedCount}/{totalStages - 1} ({Math.min(100, progressPercent)}%)</span>
        </div>
      </div>

      {/* Bilah progres */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, progressPercent)}
        aria-label="Persentase penyelesaian misi"
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#E6EFE4]"
      >
        <div
          className="h-full bg-[#15803D] transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(8, progressPercent))}%` }}
        />
      </div>

      {/* Daftar langkah yang dapat digulir di layar HP */}
      <nav aria-label="Navigasi Tahap Misi" className="overflow-x-auto pb-1">
        <ol className="flex items-stretch gap-2 min-w-max">
          {MPI_CONFIG.tahapList.map((tahap) => {
            const isActive = currentStage === tahap.id;
            const isUnlocked = tahap.id <= maxUnlockedStage;
            const isCompleted = earnedBadges.includes(String(tahap.id));

            return (
              <li key={tahap.id}>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && onSelectStage(tahap.id)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : isCompleted
                      ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D] hover:bg-[#DCFCE7]'
                      : isUnlocked
                      ? 'border-[#D5E0D2] bg-[#F8FAF7] text-[#1A261C] hover:bg-[#EDF5EE]'
                      : 'border-[#E5EAE3] bg-[#F4F6F3] text-[#6E7F70] cursor-not-allowed opacity-75'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : !isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-current text-[11px] font-mono-tabular">
                      {tahap.id}
                    </span>
                  )}
                  <span>
                    {tahap.id}. {tahap.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </section>
  );
};
