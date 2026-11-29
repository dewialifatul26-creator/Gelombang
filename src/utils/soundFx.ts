// Utilitas WebAudio sederhana untuk umpan balik dan pratinjau frekuensi bunyi (tanpa file audio eksternal)

let sharedAudioCtx: AudioContext | null = null;
let activeToneOsc: OscillatorNode | null = null;
let activeToneGain: GainNode | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playFeedbackChime(type: 'record' | 'success' | 'hint', muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'record') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12); // E5
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.1);
      osc.frequency.setValueAtTime(783.99, now + 0.2);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.45);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.linearRampToValueAtTime(280, now + 0.16);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch {
    // Abaikan jika browser membatasi AudioContext
  }
}

export function playFrequencySample(
  frequencyHz: number,
  amplitudeCm: number,
  speedMs: number,
  muted: boolean
): { played: boolean; reason: string } {
  stopFrequencySample();
  if (muted) {
    return { played: false, reason: 'Suara sedang dibisukan.' };
  }
  if (speedMs === 0) {
    return { played: false, reason: 'Di ruang hampa (vakum), gelombang bunyi tidak dapat merambat.' };
  }
  if (frequencyHz < 20) {
    return {
      played: false,
      reason: 'Frekuensi < 20 Hz (Infrasonik) berada di bawah batas pendengaran manusia.',
    };
  }
  if (frequencyHz > 20000) {
    return {
      played: false,
      reason: 'Frekuensi > 20.000 Hz (Ultrasonik) berada di atas batas pendengaran manusia.',
    };
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return { played: false, reason: 'Peramban tidak mendukung WebAudio.' };
  }

  try {
    // Batasi frekuensi audio ke rentang aman nyaman bagi telinga pelajar (60 Hz - 4000 Hz)
    const safeFreq = Math.min(Math.max(frequencyHz, 60), 4000);
    const volume = Math.min(0.14, 0.02 + (amplitudeCm / 10) * 0.1);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(safeFreq, ctx.currentTime);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.2);

    activeToneOsc = osc;
    activeToneGain = gain;

    const note =
      frequencyHz !== safeFreq
        ? `Nada pratinjau diputar aman pada ${safeFreq} Hz (mewakili zona Audiosonik).`
        : `Nada ${frequencyHz} Hz diputar selama 1,2 detik.`;

    return { played: true, reason: note };
  } catch {
    return { played: false, reason: 'Gagal memutar audio di perangkat ini.' };
  }
}

export function stopFrequencySample(): void {
  try {
    if (activeToneOsc) {
      activeToneOsc.stop();
      activeToneOsc.disconnect();
      activeToneOsc = null;
    }
    if (activeToneGain) {
      activeToneGain.disconnect();
      activeToneGain = null;
    }
  } catch {
    // abaikan
  }
}
