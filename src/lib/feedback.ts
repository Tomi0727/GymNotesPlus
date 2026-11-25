// Genera pitidos limpios por software (Web Audio API) sin archivos externos
function playTone(frequencies: number[], durationSec = 0.12, gapSec = 0.08) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    frequencies.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;

      const startTime = ctx.currentTime + index * (durationSec + gapSec);
      const endTime = startTime + durationSec;

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.25, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, endTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(endTime + 0.02);
    });
  } catch {
    // Ignorar si el navegador bloquea el audio
  }
}

// 1. Feedback suave al tocar el tilde ✓ de una serie
export function triggerSetCompleteFeedback() {
  if ('vibrate' in navigator) {
    navigator.vibrate(45);
  }
  playTone([587.33], 0.09, 0); // Un "blip" corto y agradable (nota Re5)
}

// 2. Feedback doble al terminar el descanso (para sentirlo en el bolsillo o con auris)
export function triggerRestFinishedFeedback() {
  if ('vibrate' in navigator) {
    navigator.vibrate([200, 100, 200]);
  }
  playTone([659.25, 880], 0.14, 0.07); // Doble pitido ascendente (Mi5 -> La5)
}