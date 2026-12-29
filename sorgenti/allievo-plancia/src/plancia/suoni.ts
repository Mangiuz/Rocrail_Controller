/*
  Suoni dell'annuncio "pazzo", sintetizzati con Web Audio (nessun file da caricare):
  campanella del passaggio a livello, tromba del treno con effetto Doppler,
  soffio del treno che passa, botto e gong finale.
*/
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function a(): [AudioContext, GainNode] | null {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return [ctx, master!];
  } catch { return null; }
}

function nota(f: number, t: number, dur: number, vol: number, tipo: OscillatorType = "sine", f2?: number) {
  const x = a(); if (!x) return; const [c, m] = x;
  const o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(m); o.start(t); o.stop(t + dur + 0.05);
}

function rumore(t: number, dur: number, vol: number, da: number, a_: number) {
  const x = a(); if (!x) return; const [c, m] = x;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(da, t); f.frequency.exponentialRampToValueAtTime(a_, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(m); s.start(t); s.stop(t + dur);
}

const ora = () => (a()?.[0].currentTime ?? 0);

/** Campanella del passaggio a livello: n rintocchi. */
export function campanella(n = 4, ogni = 0.33) {
  const t0 = ora();
  for (let k = 0; k < n; k++) { nota(1480, t0 + k * ogni, 0.3, 0.25); nota(2960, t0 + k * ogni, 0.15, 0.07); }
}

/** Tromba del treno: accordo che cala di tono mentre passa (effetto Doppler). */
export function tromba(dur = 1.3) {
  const t0 = ora();
  for (const f of [311, 370, 466]) nota(f, t0, dur, 0.09, "sawtooth", f * 0.84);
}

/** Soffio del treno che passa. */
export function soffio() { const t = ora(); rumore(t, 1.0, 0.5, 600, 4000); }

/** Botto: colpo basso + scoppio di rumore. */
export function botto() {
  const t = ora();
  nota(90, t, 0.7, 0.9, "sine", 35);
  rumore(t, 0.6, 0.7, 5000, 200);
}

/** Gong da stazione, tre note. */
export function gong() {
  const t0 = ora();
  [[784, 0], [659, 0.42], [523, 0.84]].forEach(([f, dt]) => {
    nota(f, t0 + dt, 1.8, 0.3); nota(f * 2.01, t0 + dt, 1.2, 0.07); nota(f * 3.02, t0 + dt, 0.8, 0.03);
  });
}
