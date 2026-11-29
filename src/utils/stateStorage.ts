import { MPI_CONFIG } from '../config/mpiConfig';
import { MPIState, SoundZoneId } from '../types/mpiTypes';

const STORAGE_KEY = 'mpi_ipa_gelombang_sumberjambe_v3';

export function getTodayIndonesianDate(): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString('id-ID');
  }
}

export function createInitialMPIState(): MPIState {
  return {
    currentStage: 0,
    maxUnlockedStage: 0,
    points: 0,
    earnedBadges: [],
    soundMuted: false,
    fontScale: 'normal',

    student: {
      name: '',
      className: '8A',
      absentNumber: '',
      date: getTodayIndonesianDate(),
    },

    stage1: {
      studentQuestion: '',
      soundHypothesis: '',
      mediumHypothesis: '',
    },

    stage2: {
      visitedTabs: ['gelombang'],
      soundMatching: {},
      quizChecked: false,
      quizPassed: false,
    },

    stage3: {
      waveTrials: [],
      independentVar: '',
      dependentVar: '',
      controlVar: '',
      observationNotes: '',
    },

    stage4: {
      calculatedPeriodAnswer: '',
      calculatedSpeedAnswer: '',
      patternInterpretation: '',
      mediumAnalysis: '',
    },

    stage5: {
      infraSensorChoice: '',
      ultraSensorChoice: '',
      audioAlertChoice: '',
      systemSequence: [
        'step_ukur',
        'step_tangkap',
        'step_peringatan',
        'step_klasifikasi',
      ],
      designReason: '',
      designPrediction: '',
    },

    stage6: {
      hypothesisStatus: '',
      finalConclusion: '',
      dailyLifeExample: '',
      selfConfidence: 3,
      reflectionNote: '',
    },

    stage7: {
      answers: {},
      submitted: false,
      score: 0,
    },
  };
}

export function loadMPIState(): MPIState {
  const fallback = createInitialMPIState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MPIState>;
    return {
      ...fallback,
      ...parsed,
      student: { ...fallback.student, ...(parsed.student || {}), date: parsed.student?.date || fallback.student.date },
      stage1: { ...fallback.stage1, ...(parsed.stage1 || {}) },
      stage2: { ...fallback.stage2, ...(parsed.stage2 || {}) },
      stage3: { ...fallback.stage3, ...(parsed.stage3 || {}) },
      stage4: { ...fallback.stage4, ...(parsed.stage4 || {}) },
      stage5: { ...fallback.stage5, ...(parsed.stage5 || {}) },
      stage6: { ...fallback.stage6, ...(parsed.stage6 || {}) },
      stage7: { ...fallback.stage7, ...(parsed.stage7 || {}) },
    };
  } catch {
    return fallback;
  }
}

export function saveMPIState(state: MPIState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau diblokir
  }
}

export function clearMPIState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan
  }
}

export function classifyFrequency(frequencyHz: number): {
  id: SoundZoneId;
  label: string;
  rangeText: string;
  description: string;
} {
  if (frequencyHz < 20) {
    return {
      id: 'infrasonik',
      label: MPI_CONFIG.simulasiGelombang.zonaBunyi.infrasonik.nama,
      rangeText: MPI_CONFIG.simulasiGelombang.zonaBunyi.infrasonik.rentang,
      description: MPI_CONFIG.simulasiGelombang.zonaBunyi.infrasonik.contoh,
    };
  }
  if (frequencyHz <= 20000) {
    return {
      id: 'audiosonik',
      label: MPI_CONFIG.simulasiGelombang.zonaBunyi.audiosonik.nama,
      rangeText: MPI_CONFIG.simulasiGelombang.zonaBunyi.audiosonik.rentang,
      description: MPI_CONFIG.simulasiGelombang.zonaBunyi.audiosonik.contoh,
    };
  }
  return {
    id: 'ultrasonik',
    label: MPI_CONFIG.simulasiGelombang.zonaBunyi.ultrasonik.nama,
    rangeText: MPI_CONFIG.simulasiGelombang.zonaBunyi.ultrasonik.rentang,
    description: MPI_CONFIG.simulasiGelombang.zonaBunyi.ultrasonik.contoh,
  };
}

export function getAchievementLevel(points: number): {
  title: string;
  description: string;
} {
  if (points >= 320) {
    return {
      title: 'Ilmuwan Muda Sumberjambe (Level Tertinggi)',
      description: 'Penguasaan konsep gelombang dan klasifikasi frekuensi bunyimu sangat baik!',
    };
  }
  if (points >= 200) {
    return {
      title: 'Asisten Peneliti Profesor Cilik (Level Madya)',
      description: 'Analisis data gelombang dan penerapan sains pedesaanmu sudah kuat.',
    };
  }
  return {
    title: 'Penjelajah Alam Desa (Level Dasar)',
    description: 'Langkah awal yang baik dalam menyelidiki fenomena gelombang di sekitar kita.',
  };
}
