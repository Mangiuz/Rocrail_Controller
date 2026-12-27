import { useEffect, useRef, useState } from "react";
import type { ConfigAllievo } from "@/motore/motore.js";

export interface Turno {
  testo: string;          // come lo scrive l'eliminacode, per esempio "07"
  numero: number | null;
  cifre: number;
  ok: boolean;            // il sito ha risposto negli ultimi 10 s
  aggiornato: Date | null;
  scatti: number;         // aumenta a ogni avanzamento: serve per far partire le animazioni
  remoto: boolean;
}

let audio: AudioContext | null = null;
function biip() {
  try {
    audio = audio || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1040, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.38, t + 0.025);
    g.gain.setValueAtTime(0.38, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.36);
  } catch { /* niente audio: pazienza */ }
}

/**
 * Numero dell'allievo alla guida.
 * - con config.sorgente: lo rilegge dall'eliminacode ({"numero":39,"numero_formattato":"39","cifre":2,...});
 * - senza sorgente: si cambia dal televisore (frecce, +/−, Pagina su/giù, Invio) e resta memorizzato.
 */
export function useEliminacode(c: ConfigAllievo): Turno {
  const remoto = !!c.sorgente;
  const [t, setT] = useState<Turno>(() => {
    let n = c.primo ?? 1;
    try { const v = parseInt(localStorage.getItem("allievo.n") || "", 10); if (Number.isFinite(v)) n = v; } catch { /* */ }
    return { testo: remoto ? "--" : String(n).padStart(2, "0"), numero: remoto ? null : n, cifre: 2, ok: true, aggiornato: null, scatti: 0, remoto };
  });
  const ultimo = useRef<{ n?: number; at: number }>({ at: 0 });

  // sblocca l'audio al primo tocco (Chrome non suona senza un gesto, salvo --autoplay-policy)
  useEffect(() => {
    const f = () => { try { audio = audio || new AudioContext(); audio.resume(); } catch { /* */ } };
    addEventListener("pointerdown", f, { once: true });
    return () => removeEventListener("pointerdown", f);
  }, []);

  useEffect(() => {
    if (!remoto) return;
    let vivo = true;
    const leggi = async () => {
      try {
        const url = c.sorgente + (c.sorgente.includes("?") ? "&" : "?") + "_=" + Date.now();
        const r = await fetch(url, { cache: "no-store", credentials: "omit" });
        const d = await r.json();
        const n = parseInt(d.numero, 10);
        if (!d.ok || !Number.isFinite(n)) throw new Error("risposta senza numero");
        const cifre = +d.cifre || 2;
        const testo = String(d.numero_formattato ?? n).padStart(cifre, "0");
        const prima = ultimo.current.n;
        const avanti = prima !== undefined && (n > prima || (prima >= 99 && n === 0));
        ultimo.current = { n, at: Date.now() };
        if (avanti && c.suono) biip();
        if (!vivo) return;
        setT(s => ({ ...s, testo, numero: n, cifre, ok: true, remoto: true,
          aggiornato: d.ultimo_aggiornamento ? new Date(d.ultimo_aggiornamento) : s.aggiornato,
          scatti: prima !== undefined && prima !== n ? s.scatti + 1 : s.scatti }));
      } catch {
        // sito irraggiungibile: resta l'ultimo numero, la spia diventa rossa dopo 10 s
        if (vivo && Date.now() - ultimo.current.at > 10000) setT(s => (s.ok ? { ...s, ok: false } : s));
      }
    };
    leggi();
    const id = setInterval(leggi, Math.max(1, c.ogniSec || 2) * 1000);
    return () => { vivo = false; clearInterval(id); };
  }, [remoto, c.sorgente, c.ogniSec, c.suono]);

  useEffect(() => {
    if (remoto) return;
    const passo = (d: number) => setT(s => {
      const n = Math.max(0, Math.min(99, (s.numero ?? 0) + d));
      try { localStorage.setItem("allievo.n", String(n)); } catch { /* */ }
      if (d > 0 && c.suono) biip();
      return { ...s, numero: n, testo: String(n).padStart(2, "0"), scatti: s.scatti + 1 };
    });
    const k = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowUp", "PageDown", " ", "+", "Enter"].includes(e.key)) { passo(1); e.preventDefault(); }
      else if (["ArrowLeft", "ArrowDown", "PageUp", "-", "Backspace"].includes(e.key)) { passo(-1); e.preventDefault(); }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [remoto, c.suono]);

  return t;
}
