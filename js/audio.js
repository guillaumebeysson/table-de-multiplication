import { save } from "./storage.js";

/* -------------------------
   MOTEUR AUDIO WEB AUDIO API (0 fichier externe)
   ------------------------- */
let audioCtx = null;

function ensureAudio() {
    if (!save.soundOn) return null;
    if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
    }
    return audioCtx;
}

function playTone(freq, duration, type = "sine", gainVal = 0.14, delay = 0, freqEnd = null) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
}

export const SFX = {
    click() {
        playTone(540, 0.055, "triangle", 0.08, 0, 420);
    },
    erase() {
        playTone(280, 0.06, "triangle", 0.07, 0, 200);
    },
    hit(combo = 1) {
        const boost = Math.min(combo, 8) * 35;
        playTone(360 + boost, 0.12, "triangle", 0.16, 0, 620 + boost);
        playTone(180, 0.11, "sawtooth", 0.07, 0.06, 90);
    },
    crit(combo = 1) {
        const boost = Math.min(combo, 8) * 25;
        playTone(520 + boost, 0.1, "square", 0.09, 0, 960 + boost);
        playTone(780 + boost, 0.16, "triangle", 0.16, 0.07, 1180 + boost);
        playTone(130, 0.18, "sawtooth", 0.1, 0.05, 65);
    },
    hurt() {
        playTone(220, 0.18, "sawtooth", 0.12, 0, 95);
        playTone(140, 0.24, "square", 0.07, 0.1, 70);
    },
    win() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, idx) => playTone(n, idx === 3 ? 0.42 : 0.16, "triangle", 0.16, idx * 0.11));
    },
    lose() {
        [330, 293.66, 261.63, 220].forEach((n, idx) => playTone(n, 0.22, "triangle", 0.12, idx * 0.13));
    },
    buy() {
        playTone(660, 0.1, "sine", 0.14, 0);
        playTone(990, 0.18, "sine", 0.16, 0.08);
    },
    upgrade() {
        playTone(440, 0.09, "triangle", 0.13, 0);
        playTone(660, 0.11, "triangle", 0.14, 0.08);
        playTone(990, 0.22, "triangle", 0.16, 0.16);
    },
    prestige() {
        [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
            playTone(n, idx === 5 ? 0.55 : 0.14, "triangle", 0.15, idx * 0.09);
        });
    },
    badge() {
        playTone(587.33, 0.1, "triangle", 0.14, 0);
        playTone(880, 0.12, "triangle", 0.14, 0.09);
        playTone(1174.66, 0.26, "triangle", 0.16, 0.18);
    }
};

export function vibrate(pattern) {
    if (navigator.vibrate) {
        try {
            navigator.vibrate(pattern);
        } catch {
            // Non supporté
        }
    }
}