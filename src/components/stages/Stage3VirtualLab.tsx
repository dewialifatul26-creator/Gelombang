import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  PlusCircle,
  Waves,
  Info,
  Trash2,
} from 'lucide-react';
import { MPI_CONFIG } from '../../config/mpiConfig';
import { MediumId, MPIState, WaveTrial } from '../../types/mpiTypes';
import { classifyFrequency } from '../../utils/stateStorage';
import { playFeedbackChime, playFrequencySample, stopFrequencySample } from '../../utils/soundFx';
import { ProfesorCilik } from '../ProfesorCilik';

interface Stage3VirtualLabProps {
  state: MPIState;
  onUpdateStage3: (patch: Partial<MPIState['stage3']>) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

/**
 * MODEL ILMIAH SIMULASI GELOMBANG & BUNYI (IPA SMP KELAS 8):
 * 1. Cepat rambat bunyi v (m/s) bergantung pada kerapatan & elastisitas medium:
 *    Udara (20°C) = 343 m/s, Air Sungai = 1482 m/s, Bambu/Kayu = 3800 m/s, Vakum = 0 m/s.
 * 2. Panjang gelombang: lambda = v / f (meter). Jika v = 0, gelombang mekanik tidak merambat.
 * 3. Periode gelombang: T = 1 / f (sekon).
 * 4. Amplitudo A (1 - 10 cm) memengaruhi simpangan getaran & energi/kuat bunyi, tidak mengubah f maupun lambda.
 * 5. Klasifikasi frekuensi: Infrasonik (< 20 Hz), Audiosonik (20 - 20.000 Hz), Ultrasonik (> 20.000 Hz).
 */
export const Stage3VirtualLab: React.FC<Stage3VirtualLabProps> = ({
  state,
  onUpdateStage3,
  onBack,
  onCompleteStage,
}) => {
  const [frequencyHz, setFrequencyHz] = React.useState<number>(
    MPI_CONFIG.simulasiGelombang.defaultFrekuensiHz
  );
  const [amplitudeCm, setAmplitudeCm] = React.useState<number>(
    MPI_CONFIG.simulasiGelombang.defaultAmplitudoCm
  );
  const [mediumId, setMediumId] = React.useState<MediumId>('udara');
  const [isPlaying, setIsPlaying] = React.useState<boolean>(true);
  const [audioStatus, setAudioStatus] = React.useState<string>('');
  const [justRecordedWave, setJustRecordedWave] = React.useState<boolean>(false);
  const [errorMsg, setErrorMsg] = React.useState('');

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const phaseRef = React.useRef<number>(0);

  const medium = MPI_CONFIG.simulasiGelombang.mediums[mediumId];
  const speedMs = medium.cepatRambatMs;
  const wavelengthM = speedMs > 0 ? speedMs / frequencyHz : null;
  const periodS = 1 / frequencyHz;
  const zoneInfo = classifyFrequency(frequencyHz);

  const minLog = Math.log10(MPI_CONFIG.simulasiGelombang.minFrekuensiHz);
  const maxLog = Math.log10(MPI_CONFIG.simulasiGelombang.maxFrekuensiHz);
  const sliderVal = Math.round(((Math.log10(frequencyHz) - minLog) / (maxLog - minLog)) * 1000);

  const handleSliderFrequency = (val: number) => {
    const exp = minLog + (val / 1000) * (maxLog - minLog);
    const freq = Math.round(Math.pow(10, exp));
    setFrequencyHz(
      Math.min(
        MPI_CONFIG.simulasiGelombang.maxFrekuensiHz,
        Math.max(MPI_CONFIG.simulasiGelombang.minFrekuensiHz, freq)
      )
    );
  };

  React.useEffect(() => {
    let animId = 0;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#F7FAF6';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#E2EBE0';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 30; gy < h; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const splitY = Math.round(h * 0.56);
      ctx.strokeStyle = '#CBD9C7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(w, splitY);
      ctx.stroke();

      ctx.fillStyle = '#166534';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('1. Representasi Osiloskop Gelombang (Simpangan vs Jarak)', 14, 20);
      ctx.fillText('2. Model Partikel Medium (Gelombang Longitudinal: Rapatan & Renggangan)', 14, splitY + 20);

      const waveCenterY = Math.round(splitY * 0.56);
      ctx.strokeStyle = '#94A3B8';
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(20, waveCenterY);
      ctx.lineTo(w - 20, waveCenterY);
      ctx.stroke();
      ctx.setLineDash([]);

      const logFreqFactor = (Math.log10(frequencyHz) - minLog) / (maxLog - minLog);
      const mediumScale = speedMs > 0 ? Math.sqrt(343 / speedMs) : 1;
      const cyclesVisible = Math.min(18, Math.max(1.2, (1.5 + logFreqFactor * 11) * mediumScale));
      const ampPx = speedMs === 0 ? 0 : (amplitudeCm / 10) * 46;

      if (speedMs === 0) {
        ctx.fillStyle = '#991B1B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          'Ruang Hampa (Vakum): Tidak ada partikel medium → Bunyi tidak dapat merambat (v = 0 m/s)',
          w / 2,
          waveCenterY - 12
        );
        ctx.fillText('Partikel Medium: Kosong (0 partikel)', w / 2, splitY + 66);
        ctx.textAlign = 'left';
      } else {
        ctx.strokeStyle =
          zoneInfo.id === 'infrasonik'
            ? '#D97706'
            : zoneInfo.id === 'audiosonik'
            ? '#0284C7'
            : '#7C3AED';
        ctx.lineWidth = 3;
        ctx.beginPath();
        const startX = 24;
        const spanW = w - 48;
        for (let x = 0; x <= spanW; x += 2) {
          const normX = x / spanW;
          const y = waveCenterY - ampPx * Math.sin(normX * cyclesVisible * Math.PI * 2 - phaseRef.current);
          if (x === 0) ctx.moveTo(startX + x, y);
          else ctx.lineTo(startX + x, y);
        }
        ctx.stroke();

        const particleCenterY = splitY + 64;
        const cols = 34;
        const rows = 3;
        const longAmpPx = (amplitudeCm / 10) * 14;
        ctx.fillStyle = medium.partikelWarna;

        for (let r = 0; r < rows; r++) {
          const py = particleCenterY - 16 + r * 16;
          for (let c = 0; c < cols; c++) {
            const normX = c / (cols - 1);
            const eqX = startX + normX * spanW;
            const dx = longAmpPx * Math.sin(normX * cyclesVisible * Math.PI * 2 - phaseRef.current);
            ctx.beginPath();
            ctx.arc(eqX + dx, py, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (isPlaying && !reducedMotion && speedMs > 0) {
        const angularSpeed = 0.04 + logFreqFactor * 0.14;
        phaseRef.current += angularSpeed;
        animId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [frequencyHz, amplitudeCm, mediumId, speedMs, isPlaying, medium.partikelWarna, minLog, maxLog, zoneInfo.id]);

  React.useEffect(() => {
    return () => stopFrequencySample();
  }, []);

  const handlePlaySample = () => {
    const res = playFrequencySample(frequencyHz, amplitudeCm, speedMs, state.soundMuted);
    setAudioStatus(res.reason);
  };

  const handleRecordWaveTrial = () => {
    const newTrial: WaveTrial = {
      id: `w_${Date.now()}`,
      frequencyHz,
      amplitudeCm,
      mediumId,
      mediumLabel: medium.nama,
      speedMs,
      wavelengthM,
      periodS,
      zoneLabel: zoneInfo.label,
      recordedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    onUpdateStage3({ waveTrials: [...state.stage3.waveTrials, newTrial] });
    playFeedbackChime('record', state.soundMuted);
    setJustRecordedWave(true);
    window.setTimeout(() => setJustRecordedWave(false), 1400);
  };

  const handleDeleteWaveTrial = (id: string) => {
    onUpdateStage3({
      waveTrials: state.stage3.waveTrials.filter((t) => t.id !== id),
    });
  };

  const handleNext = () => {
    if (state.stage3.waveTrials.length < MPI_CONFIG.simulasiGelombang.minRekamPercobaan) {
      setErrorMsg(
        `Rekam minimal ${MPI_CONFIG.simulasiGelombang.minRekamPercobaan} percobaan gelombang (cobalah Infrasonik, Audiosonik, dan Ultrasonik) pada Lab Maya.`
      );
      return;
    }
    if (
      !state.stage3.independentVar.trim() ||
      !state.stage3.dependentVar.trim() ||
      !state.stage3.controlVar.trim() ||
      state.stage3.observationNotes.trim().length < 8
    ) {
      setErrorMsg('Lengkapi identifikasi Variabel Bebas, Terikat, Kontrol, dan Catatan Pengamatan sebelum lanjut.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      <section aria-label="Lab Maya Gelombang dan Bunyi" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#0369A1]">Misi 3 · Lab Maya Gelombang & Akustik</p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#14532D]">
              Simulasi Gelombang, Frekuensi Bunyi & Medium
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#1E293B] hover:bg-[#E2E8F0] min-h-[40px]"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
            </button>
            <button
              type="button"
              onClick={handlePlaySample}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369A1] min-h-[40px]"
            >
              <Volume2 className="w-4 h-4" />
              <span>Dengar Bunyi</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Canvas Stage */}
          <div className="lg:col-span-7 space-y-3">
            <canvas
              ref={canvasRef}
              width={660}
              height={320}
              className="w-full h-auto rounded-xl border border-[#CBD9C7] bg-[#F7FAF6]"
              aria-label="Kanvas simulasi gelombang transversal dan partikel longitudinal"
            />

            {/* Readout Real-Time */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-lg border border-[#D4E4D1] bg-[#F7FAF6] p-3">
                <p className="text-[11px] font-medium text-[#4A5D4D]">Klasifikasi Bunyi</p>
                <p className="text-sm font-bold text-[#14532D] mt-0.5">{zoneInfo.label}</p>
                <p className="text-[11px] text-[#475569] font-mono-tabular">{zoneInfo.rangeText}</p>
              </div>
              <div className="rounded-lg border border-[#D4E4D1] bg-[#F7FAF6] p-3">
                <p className="text-[11px] font-medium text-[#4A5D4D]">Cepat Rambat (v)</p>
                <p className="text-sm font-bold text-[#0369A1] font-mono-tabular mt-0.5">
                  {speedMs.toLocaleString('id-ID')} m/s
                </p>
                <p className="text-[11px] text-[#475569] truncate">{medium.nama}</p>
              </div>
              <div className="rounded-lg border border-[#D4E4D1] bg-[#F7FAF6] p-3">
                <p className="text-[11px] font-medium text-[#4A5D4D]">Panjang Gelombang (λ)</p>
                <p className="text-sm font-bold text-[#15803D] font-mono-tabular mt-0.5">
                  {wavelengthM !== null ? `${wavelengthM.toFixed(4)} m` : '0 m (Tak Merambat)'}
                </p>
                <p className="text-[11px] text-[#475569]">λ = v / f</p>
              </div>
              <div className="rounded-lg border border-[#D4E4D1] bg-[#F7FAF6] p-3">
                <p className="text-[11px] font-medium text-[#4A5D4D]">Periode (T)</p>
                <p className="text-sm font-bold text-[#0F172A] font-mono-tabular mt-0.5">
                  {periodS >= 0.01 ? `${periodS.toFixed(3)} s` : `${(periodS * 1000).toFixed(3)} ms`}
                </p>
                <p className="text-[11px] text-[#475569]">T = 1 / f</p>
              </div>
            </div>

            {audioStatus && (
              <p role="status" className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-2 text-xs font-medium text-[#075985]">
                {audioStatus}
              </p>
            )}

            <div className="flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
              <Info className="w-4 h-4 shrink-0 text-[#0369A1] mt-0.5" aria-hidden="true" />
              <p>{MPI_CONFIG.simulasiGelombang.asumsiSimulasi}</p>
            </div>
          </div>

          {/* Control Deck */}
          <div className="lg:col-span-5 rounded-xl border border-[#DCE6D9] bg-[#F9FBF8] p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="freq-slider" className="text-sm font-semibold text-[#1E293B]">
                  Frekuensi (f)
                </label>
                <span className="font-mono-tabular text-sm font-bold text-[#0369A1]">
                  {frequencyHz.toLocaleString('id-ID')} Hz
                </span>
              </div>
              <input
                id="freq-slider"
                type="range"
                min={0}
                max={1000}
                value={sliderVal}
                onChange={(e) => handleSliderFrequency(Number(e.target.value))}
                className="w-full accent-[#0284C7] min-h-[36px]"
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '10 Hz (Infrasonik)', val: 10 },
                  { label: '440 Hz (Audiosonik)', val: 440 },
                  { label: '2.500 Hz (Jangkrik)', val: 2500 },
                  { label: '35.000 Hz (Ultrasonik)', val: 35000 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setFrequencyHz(preset.val)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
                      frequencyHz === preset.val
                        ? 'border-[#0284C7] bg-[#E0F2FE] text-[#075985]'
                        : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="amp-slider" className="text-sm font-semibold text-[#1E293B]">
                  Amplitudo (A) — Kuat Getaran
                </label>
                <span className="font-mono-tabular text-sm font-bold text-[#B45309]">{amplitudeCm} cm</span>
              </div>
              <input
                id="amp-slider"
                type="range"
                min={MPI_CONFIG.simulasiGelombang.minAmplitudoCm}
                max={MPI_CONFIG.simulasiGelombang.maxAmplitudoCm}
                step={1}
                value={amplitudeCm}
                onChange={(e) => setAmplitudeCm(Number(e.target.value))}
                className="w-full accent-[#D97706] min-h-[36px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="medium-select" className="block text-sm font-semibold text-[#1E293B]">
                Medium Perambatan Bunyi
              </label>
              <select
                id="medium-select"
                value={mediumId}
                onChange={(e) => setMediumId(e.target.value as MediumId)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] min-h-[44px]"
              >
                {Object.values(MPI_CONFIG.simulasiGelombang.mediums).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama} — {m.cepatRambatMs} m/s
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#475569]">{medium.deskripsi}</p>
            </div>

            <button
              type="button"
              onClick={handleRecordWaveTrial}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#166534] transition-colors min-h-[44px]"
            >
              <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Rekam Data Gelombang ke Tabel ({state.stage3.waveTrials.length}/3 min.)</span>
            </button>

            {justRecordedWave && (
              <p role="status" className="text-xs font-semibold text-[#15803D] text-center">
                Data simulasi gelombang berhasil ditambahkan ke tabel!
              </p>
            )}
          </div>
        </div>

        {/* Tabel Data Simulasi */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#14532D] flex items-center gap-1.5">
              <Waves className="w-4 h-4" aria-hidden="true" />
              <span>Tabel Data Simulasi Gelombang (Label: Data Simulasi)</span>
            </h3>
            <span className="text-xs text-[#475569] tabular-nums">
              Tercatat: {state.stage3.waveTrials.length} percobaan
            </span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[#DCE6D9]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#EDF5EE] text-[#14532D]">
                <tr>
                  <th className="p-2.5 font-semibold">No</th>
                  <th className="p-2.5 font-semibold">Frekuensi</th>
                  <th className="p-2.5 font-semibold">Amplitudo</th>
                  <th className="p-2.5 font-semibold">Medium (v)</th>
                  <th className="p-2.5 font-semibold">Panjang Gel. (λ)</th>
                  <th className="p-2.5 font-semibold">Jenis Bunyi</th>
                  <th className="p-2.5 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4ECE2]">
                {state.stage3.waveTrials.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-[#64748B]">
                      Belum ada data simulasi. Ubah frekuensi/medium lalu klik &ldquo;Rekam Data Gelombang ke Tabel&rdquo;.
                    </td>
                  </tr>
                ) : (
                  state.stage3.waveTrials.map((trial, idx) => (
                    <tr key={trial.id} className="bg-white">
                      <td className="p-2.5 font-mono-tabular">{idx + 1}</td>
                      <td className="p-2.5 font-mono-tabular">{trial.frequencyHz.toLocaleString('id-ID')} Hz</td>
                      <td className="p-2.5 font-mono-tabular">{trial.amplitudeCm} cm</td>
                      <td className="p-2.5">{trial.mediumLabel} ({trial.speedMs} m/s)</td>
                      <td className="p-2.5 font-mono-tabular">
                        {trial.wavelengthM !== null ? `${trial.wavelengthM.toFixed(4)} m` : 'Tak merambat'}
                      </td>
                      <td className="p-2.5 font-semibold text-[#0369A1]">{trial.zoneLabel}</td>
                      <td className="p-2.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteWaveTrial(trial.id)}
                          aria-label={`Hapus percobaan ${idx + 1}`}
                          className="rounded p-1.5 text-[#991B1B] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ProfesorCilik
        mood="happy"
        message="Bagus! Coba rekam minimal 3 data dengan frekuensi berbeda (Infrasonik, Audiosonik, dan Ultrasonik) serta bandingkan perubahan mediumnya. Lalu identifikasikan variabel penelitianmu di bawah ini."
      />

      {/* Isian Variabel Penyelidikan */}
      <section aria-label="Identifikasi Variabel Penelitian" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#14532D]">Variabel & Catatan Eksperimen Lab Maya</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="var-free" className="block text-sm font-semibold text-[#1E293B]">
              Variabel Bebas (yang diubah-ubah) <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="var-free"
              type="text"
              value={state.stage3.independentVar}
              onChange={(e) => onUpdateStage3({ independentVar: e.target.value })}
              placeholder="Contoh: Frekuensi bunyi (Hz) dan medium"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="var-dep" className="block text-sm font-semibold text-[#1E293B]">
              Variabel Terikat (yang diamati/diukur) <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="var-dep"
              type="text"
              value={state.stage3.dependentVar}
              onChange={(e) => onUpdateStage3({ dependentVar: e.target.value })}
              placeholder="Contoh: Panjang gelombang (λ) dan jenis bunyi"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="var-ctrl" className="block text-sm font-semibold text-[#1E293B]">
              Variabel Kontrol (yang dijaga tetap) <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="var-ctrl"
              type="text"
              value={state.stage3.controlVar}
              onChange={(e) => onUpdateStage3({ controlVar: e.target.value })}
              placeholder="Contoh: Suhu lingkungan 20°C dan amplitudo"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm min-h-[44px]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="obs-notes" className="block text-sm font-semibold text-[#1E293B]">
            Catatan Pengamatan Lab Maya <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="obs-notes"
            rows={2}
            value={state.stage3.observationNotes}
            onChange={(e) => onUpdateStage3({ observationNotes: e.target.value })}
            placeholder="Tuliskan hal penting yang kamu amati saat menaikkan frekuensi, mengubah amplitudo, atau memilih medium vakum..."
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
            <span>Lanjut Olah Data (Misi 4)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
