// MaternAI Emergency Ringing Sound System using Web Audio API

let audioCtx = null;
let sirenInterval = null;
let isRinging = false;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function playEmergencyAlarm() {
  if (isRinging) return;
  isRinging = true;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    let isHigh = true;

    const playTone = () => {
      try {
        if (!isRinging || ctx.state === 'closed') return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Alternating high-low emergency alarm frequency (880Hz / 620Hz)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(isHigh ? 880 : 620, ctx.currentTime);

        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.38);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.38);

        isHigh = !isHigh;
      } catch (e) {
        console.error("Tone playback error", e);
      }
    };

    // Play first tone immediately
    playTone();
    // Repeat every 420ms for urgent ringing effect
    sirenInterval = setInterval(playTone, 420);
  } catch (err) {
    console.error("Emergency alarm error:", err);
  }
}

export function stopEmergencyAlarm() {
  isRinging = false;
  if (sirenInterval) {
    clearInterval(sirenInterval);
    sirenInterval = null;
  }
}

export function isAlarmPlaying() {
  return isRinging;
}
