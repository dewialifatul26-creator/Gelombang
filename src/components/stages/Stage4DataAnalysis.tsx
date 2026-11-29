import React from 'react';
import { ArrowLeft, ArrowRight, BarChart3, CheckCircle2, AlertCircle } from 'lucide-react';
import { MPIState } from '../../types/mpiTypes';
import { ProfesorCilik } from '../ProfesorCilik';
import { playFeedbackChime } from '../../utils/soundFx';

interface Stage4DataAnalysisProps {
  state: MPIState;
  onUpdateStage4: (patch: Partial<MPIState['stage4']>) => void;
  onSaveChartImage: (dataUrl: string) => void;
  onBack: () => void;
  onCompleteStage: () => void;
}

export const Stage4DataAnalysis: React.FC<Stage4DataAnalysisProps> = ({
  state,
  onUpdateStage4,
  onSaveChartImage,
  onBack,
  onCompleteStage,
}) => {
  const chartCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [mathFeedback, setMathFeedback] = React.useState<{ ok: boolean; msg: string } | null>(null);
  const [errorMsg, setErrorMsg] = React.useState('');

  React.useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 66;
    const padRight = 28;
    const padTop = 36;
    const padBottom = 50;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    ctx.fillStyle = '#14532D';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'Grafik Frekuensi (Hz) vs Panjang Gelombang λ (m) — Data Simulasi',
      padLeft,
      20
    );

    ctx.strokeStyle = '#E2EBE0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gy = padTop + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(w - padRight, gy);
      ctx.stroke();
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(w - padRight, padTop + plotH);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Frekuensi f (Hz, skala log)', padLeft + plotW / 2 - 70, h - 12);
    ctx.save();
    ctx.translate(18, padTop + plotH / 2 + 45);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Panjang Gelombang λ (m)', 0, 0);
    ctx.restore();

    const validTrials = state.stage3.waveTrials
      .filter((t) => t.wavelengthM !== null && t.wavelengthM > 0)
      .sort((a, b) => a.frequencyHz - b.frequencyHz);

    if (validTrials.length === 0) {
      ctx.fillStyle = '#64748B';
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Belum ada data simulasi gelombang (v > 0) untuk digrafikkan.', padLeft + 24, padTop + plotH / 2);
    } else {
      const minLogF = Math.log10(5);
      const maxLogF = Math.log10(40000);
      const maxLambda = Math.max(...validTrials.map((t) => t.wavelengthM || 0), 1);

      ctx.fillStyle = '#475569';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      for (let i = 0; i <= 4; i++) {
        const val = (maxLambda * (4 - i)) / 4;
        const gy = padTop + (plotH * i) / 4;
        ctx.fillText(`${val.toFixed(1)}m`, 26, gy + 4);
      }

      [10, 100, 1000, 10000].forEach((fTick) => {
        const xNorm = (Math.log10(fTick) - minLogF) / (maxLogF - minLogF);
        const gx = padLeft + xNorm * plotW;
        ctx.fillText(`${fTick}`, gx - 12, padTop + plotH + 16);
      });

      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      validTrials.forEach((trial, idx) => {
        const xNorm = (Math.log10(trial.frequencyHz) - minLogF) / (maxLogF - minLogF);
        const yNorm = (trial.wavelengthM || 0) / maxLambda;
        const px = padLeft + Math.min(1, Math.max(0, xNorm)) * plotW;
        const py = padTop + plotH - Math.min(1, Math.max(0, yNorm)) * plotH;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      validTrials.forEach((trial) => {
        const xNorm = (Math.log10(trial.frequencyHz) - minLogF) / (maxLogF - minLogF);
        const yNorm = (trial.wavelengthM || 0) / maxLambda;
        const px = padLeft + Math.min(1, Math.max(0, xNorm)) * plotW;
        const py = padTop + plotH - Math.min(1, Math.max(0, yNorm)) * plotH;

        ctx.fillStyle = '#15803D';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    try {
      onSaveChartImage(canvas.toDataURL('image/png'));
    } catch {
      // Abaikan
    }
  }, [state.stage3.waveTrials, onSaveChartImage]);

  const handleCheckMath = () => {
    const tVal = parseFloat(state.stage4.calculatedPeriodAnswer.replace(',', '.'));
    const vVal = parseFloat(state.stage4.calculatedSpeedAnswer.replace(',', '.'));

    if (Number.isNaN(tVal) || Number.isNaN(vVal)) {
      setMathFeedback({
        ok: false,
        msg: 'Masukkan angka hasil perhitungan Periode (T) dan Cepat Rambat (v) terlebih dahulu.',
      });
      playFeedbackChime('hint', state.soundMuted);
      return;
    }

    const tOk = Math.abs(tVal - 0.002) < 0.0005;
    const vOk = Math.abs(vVal - 340) < 1;

    if (tOk && vOk) {
      setMathFeedback({
        ok: true,
        msg: 'Tepat sekali! T = 1 / 500 = 0,002 sekon dan v = 2 m × 170 Hz = 340 m/s.',
      });
      playFeedbackChime('success', state.soundMuted);
    } else {
      const tips: string[] = [];
      if (!tOk) tips.push('Cek T = 1 / f = 1 / 500 (dalam desimal sekon).');
      if (!vOk) tips.push('Cek v = λ × f = 2 × 170.');
      setMathFeedback({
        ok: false,
        msg: `Masih ada hitungan yang belum tepat. ${tips.join(' ')}`,
      });
      playFeedbackChime('hint', state.soundMuted);
    }
  };

  const handleNext = () => {
    if (
      !state.stage4.calculatedPeriodAnswer.trim() ||
      !state.stage4.calculatedSpeedAnswer.trim() ||
      state.stage4.patternInterpretation.trim().length < 10 ||
      state.stage4.mediumAnalysis.trim().length < 10
    ) {
      setErrorMsg('Lengkapi kedua hitungan matematika serta interpretasi pola gelombang dan analisis medium.');
      return;
    }
    setErrorMsg('');
    onCompleteStage();
  };

  return (
    <div className="space-y-6">
      <section aria-label="Olah Data dan Grafik" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#0369A1]">Misi 4 · Matematika & Analisis Data</p>
            <h2 className="text-2xl font-bold text-[#14532D]">Olah Data Simulasi & Baca Grafik</h2>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
            <BarChart3 className="w-4 h-4" aria-hidden="true" />
            <span>Sumber: Data Simulasi Lab Maya</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#D4E4D1] bg-[#F7FAF6] p-3 sm:p-4">
          <canvas
            ref={chartCanvasRef}
            width={640}
            height={270}
            className="w-full h-auto rounded-lg border border-[#E2EBE0] bg-white"
            aria-label="Grafik hubungan frekuensi bunyi dan panjang gelombang dari data simulasi"
          />
          <p className="text-xs text-[#475569] mt-2">
            Catatan: Grafik di atas dibuat otomatis dari <strong>data simulasi</strong> yang kamu rekam di Misi 3 (bukan data pengukuran langsung di lapangan).
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE6D9] bg-[#F9FBF8] p-4 space-y-4">
          <h3 className="text-base font-bold text-[#14532D]">Latihan Hitungan Besaran Gelombang</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="calc-period" className="block text-sm font-semibold text-[#1E293B]">
                1. Sebuah bunyi audiosonik berfrekuensi <span className="font-mono-tabular">f = 500 Hz</span>. Berapakah periodenya (<span className="font-mono-tabular">T = 1/f</span>) dalam sekon?
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="calc-period"
                  type="text"
                  inputMode="decimal"
                  value={state.stage4.calculatedPeriodAnswer}
                  onChange={(e) => onUpdateStage4({ calculatedPeriodAnswer: e.target.value })}
                  placeholder="Contoh: 0.002"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-mono-tabular min-h-[44px]"
                />
                <span className="text-sm font-semibold text-[#475569] shrink-0">sekon</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="calc-speed" className="block text-sm font-semibold text-[#1E293B]">
                2. Jika panjang gelombang <span className="font-mono-tabular">λ = 2 m</span> dan frekuensi <span className="font-mono-tabular">f = 170 Hz</span>, berapakah cepat rambatnya (<span className="font-mono-tabular">v = λ × f</span>)?
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="calc-speed"
                  type="text"
                  inputMode="decimal"
                  value={state.stage4.calculatedSpeedAnswer}
                  onChange={(e) => onUpdateStage4({ calculatedSpeedAnswer: e.target.value })}
                  placeholder="Contoh: 340"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-mono-tabular min-h-[44px]"
                />
                <span className="text-sm font-semibold text-[#475569] shrink-0">m/s</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckMath}
            className="rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369A1] min-h-[40px]"
          >
            Cek Hitungan
          </button>

          {mathFeedback && (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-lg border p-3 text-sm font-medium ${
                mathFeedback.ok
                  ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                  : 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
              }`}
            >
              {mathFeedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{mathFeedback.msg}</span>
            </div>
          )}
        </div>
      </section>

      <ProfesorCilik
        mood="thinking"
        message="Amati grafik di atas: saat frekuensi (f) makin besar pada medium yang sama, bagaimana panjang gelombang (λ)-nya? Dan jelaskan pula pengaruh jenis medium terhadap cepat rambat bunyi."
        hint1="Dari rumus λ = v / f, jika pembagi (f) semakin besar pada cepat rambat (v) tetap, nilai λ semakin kecil (berbanding terbalik)."
        hint2="Partikel pada zat padat (bambu) lebih rapat daripada air dan udara, sehingga getaran bunyi berpindah paling cepat melalui zat padat."
        showHints={true}
      />

      <section aria-label="Interpretasi Pola Data" className="rounded-xl border border-[#CBD9C7] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="pattern-interp" className="block text-sm font-semibold text-[#1E293B]">
            3. Interpretasi Pola Grafik Gelombang: Bagaimana hubungan antara frekuensi (f) dan panjang gelombang (λ) pada medium yang sama? <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="pattern-interp"
            rows={2}
            value={state.stage4.patternInterpretation}
            onChange={(e) => onUpdateStage4({ patternInterpretation: e.target.value })}
            placeholder="Contoh: Semakin besar frekuensi bunyi pada medium yang sama, panjang gelombangnya semakin pendek (berbanding terbalik)..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="medium-analysis" className="block text-sm font-semibold text-[#1E293B]">
            4. Analisis Pengaruh Medium: Mengapa cepat rambat bunyi pada batang bambu (3.800 m/s) dan air sungai (1.482 m/s) lebih besar daripada di udara (343 m/s)? <span className="text-[#B91C1C]">*</span>
          </label>
          <textarea
            id="medium-analysis"
            rows={2}
            value={state.stage4.mediumAnalysis}
            onChange={(e) => onUpdateStage4({ mediumAnalysis: e.target.value })}
            placeholder="Contoh: Karena partikel pada zat padat (bambu) dan zat cair (air) lebih rapat dibanding gas (udara)..."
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
            <span>Lanjut Rancang Solusi (Misi 5)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
