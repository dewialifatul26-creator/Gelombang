export type FontScaleMode = 'normal' | 'large' | 'xlarge';

export type SoundZoneId = 'infrasonik' | 'audiosonik' | 'ultrasonik';

export type MediumId = 'udara' | 'air_sungai' | 'bambu' | 'vakum';

export interface WaveTrial {
  id: string;
  frequencyHz: number;
  amplitudeCm: number;
  mediumId: MediumId;
  mediumLabel: string;
  speedMs: number;
  wavelengthM: number | null;
  periodS: number | null;
  zoneLabel: string;
  recordedAt: string;
}

export interface MatchingAnswerMap {
  [itemId: string]: string;
}

export interface MPIState {
  currentStage: number; // 0..8
  maxUnlockedStage: number;
  points: number;
  earnedBadges: string[];
  soundMuted: boolean;
  fontScale: FontScaleMode;

  // Tahap 0: Identitas Siswa
  student: {
    name: string;
    className: string;
    absentNumber: string;
    date: string;
  };

  // Tahap 1: Temukan Masalah
  stage1: {
    studentQuestion: string;
    soundHypothesis: string;
    mediumHypothesis: string;
  };

  // Tahap 2: Pelajari Konsep
  stage2: {
    visitedTabs: string[];
    soundMatching: MatchingAnswerMap;
    quizChecked: boolean;
    quizPassed: boolean;
  };

  // Tahap 3: Lab Maya Gelombang
  stage3: {
    waveTrials: WaveTrial[];
    independentVar: string;
    dependentVar: string;
    controlVar: string;
    observationNotes: string;
  };

  // Tahap 4: Olah Data
  stage4: {
    calculatedPeriodAnswer: string;
    calculatedSpeedAnswer: string;
    patternInterpretation: string;
    mediumAnalysis: string;
  };

  // Tahap 5: Rancang Solusi Gelombang Desa
  stage5: {
    infraSensorChoice: string;
    ultraSensorChoice: string;
    audioAlertChoice: string;
    systemSequence: string[];
    designReason: string;
    designPrediction: string;
  };

  // Tahap 6: Simpulkan & Refleksi
  stage6: {
    hypothesisStatus: 'terbukti' | 'sebagian' | 'revisi' | '';
    finalConclusion: string;
    dailyLifeExample: string;
    selfConfidence: number; // 1..4
    reflectionNote: string;
  };

  // Tahap 7: Evaluasi
  stage7: {
    answers: { [questionId: string]: number };
    submitted: boolean;
    score: number;
  };
}
