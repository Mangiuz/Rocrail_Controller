import { useEffect, useMemo, useState } from "react";
import type { Turno } from "./useEliminacode";
import { botto, campanella, gong, soffio, tromba } from "./suoni";

/*
  ANNUNCIO "PAZZO": il nuovo numero arriva col treno.
     0,0 s  PASSAGGIO A LIVELLO: croce di Sant'Andrea, due luci rosse alternate, campanella
     1,1 s  PASSA IL TRENO a tutta velocità (tromba con effetto Doppler, schermo che trema)
     1,9 s  dietro al treno un MURO DI PALETTE si gira a onda dal centro: le palette ambra disegnano il numero
     3,0 s  BOTTO: lampo bianco, colpo, anelli d'urto, coriandoli a palette, il numero fa un giro
            e poi pulsa a onde, il resto del muro scintilla; gong
     fine   il muro si richiude a onda
  Il numero sta nelle prime 15 righe su 20 (sopra il 75 % dell'altezza): in basso alcuni televisori tagliano.
*/
const COL = 32, RIG = 20;
const T_TRENO = 1100, T_MURO = 1900, T_BOTTO = 3000;

// cifre 5 x 7, disegnate a palette con ogni punto grande 2 x 2 palette
const FONT: Record<string, string[]> = {
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
};

function maschera(testo: string): Set<number> {
  const cifre = testo.slice(0, 3).split("");
  const larg = cifre.length * 10 + (cifre.length - 1) * 2;
  const x0 = Math.floor((COL - larg) / 2), y0 = 1;
  const pieni = new Set<number>();
  cifre.forEach((c, i) => (FONT[c] || FONT["-"]).forEach((riga, y) => riga.split("").forEach((p, x) => {
    if (p !== "1") return;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++)
      pieni.add((y0 + y * 2 + dy) * COL + x0 + i * 12 + x * 2 + dx);
  })));
  return pieni;
}

function Muro({ testo, botto: b, esce }: { testo: string; botto: boolean; esce: boolean }) {
  const pieni = useMemo(() => maschera(testo), [testo]);
  const tessere = useMemo(() => Array.from({ length: COL * RIG }, (_, k) => {
    const x = k % COL, y = Math.floor(k / COL);
    const dist = Math.hypot(x - COL / 2 + 0.5, (y - 7.5) * 1.1);
    return { k, n: pieni.has(k), d: Math.round(dist * 45), s: Math.round(dist * 38), r: Math.round(Math.random() * 2600),
             e: Math.round((COL - x + y) * 18) };
  }), [pieni]);
  return (
    <div className={"muro " + (b ? "botto " : "") + (esce ? "esce" : "")}>
      {tessere.map(t => (
        <i key={t.k} className={t.n ? "n" : ""}
           style={{ ["--d" as string]: t.d + "ms", ["--s" as string]: t.s + "ms", ["--r" as string]: t.r + "ms", ["--e" as string]: t.e + "ms" }} />
      ))}
    </div>
  );
}

function Coriandoli() {
  const pezzi = useMemo(() => Array.from({ length: 90 }, (_, k) => {
    const ang = Math.random() * Math.PI * 2, forza = 25 + Math.random() * 75;
    return { k, x: Math.cos(ang) * forza, y: Math.sin(ang) * forza * 0.7 + 18 + Math.random() * 20,
             r: (Math.random() * 4 - 2) * 360, c: ["#FFB000", "#FFD25A", "#F4F1E6", "#FF4D2E"][k % 4],
             s: 0.6 + Math.random() * 1.1, d: Math.random() * 120 };
  }), []);
  return (
    <div className="coriandoli" aria-hidden>
      {pezzi.map(p => <i key={p.k} style={{ ["--x" as string]: p.x + "rem", ["--y" as string]: p.y + "rem", ["--r" as string]: p.r + "deg",
        ["--c" as string]: p.c, ["--sc" as string]: p.s, animationDelay: p.d + "ms" }} />)}
    </div>
  );
}

function Scie() {
  const righe = useMemo(() => Array.from({ length: 22 }, (_, k) => ({ k, top: 6 + Math.random() * 74, w: 20 + Math.random() * 50, d: Math.random() * 500 })), []);
  return <div className="scie" aria-hidden>{righe.map(r => <i key={r.k} style={{ top: r.top + "%", width: r.w + "rem", animationDelay: r.d + "ms" }} />)}</div>;
}

type Fase = "croce" | "treno" | "muro" | "botto";

export function AnnuncioPazzo({ turno, secondi, suono }: { turno: Turno; secondi: number; suono: boolean }) {
  const [vivo, setVivo] = useState<{ giro: number; testo: string; fase: Fase; treno: boolean; esce: boolean } | null>(null);

  useEffect(() => {
    if (!turno.avanti || !secondi) return;
    const durata = Math.max(9, secondi) * 1000;
    const su = (f: () => void) => { if (suono) f(); };
    setVivo({ giro: turno.avanti, testo: turno.testo, fase: "croce", treno: false, esce: false });
    su(() => campanella(4));
    const t = [
      setTimeout(() => su(() => tromba()), T_TRENO - 150),
      setTimeout(() => { setVivo(v => v && { ...v, fase: "treno", treno: true }); su(soffio); }, T_TRENO),
      setTimeout(() => setVivo(v => v && { ...v, fase: "muro" }), T_MURO),
      setTimeout(() => setVivo(v => v && { ...v, treno: false }), T_TRENO + 1100),
      setTimeout(() => { setVivo(v => v && { ...v, fase: "botto" }); su(botto); }, T_BOTTO),
      setTimeout(() => su(gong), T_BOTTO + 250),
      setTimeout(() => setVivo(v => v && { ...v, esce: true }), durata - 1100),
      setTimeout(() => setVivo(null), durata),
    ];
    return () => t.forEach(clearTimeout);
  }, [turno.avanti]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!vivo) return null;
  const f = vivo.fase;
  return (
    <div key={vivo.giro} className={"pazzo " + (f === "treno" ? "trema " : "") + (vivo.esce ? "esce" : "")} role="alert" aria-live="assertive">
      <div className="pazzo-fondo" />

      {f === "croce" && (
        <div className="croce">
          <div className="lampo-rosso sx" /><div className="lampo-rosso dx" />
          <div className="sant-andrea"><i /><i /></div>
          <div className="luce sx" /><div className="luce dx" />
          <div className="annuncio-banda alta" /><div className="annuncio-banda bassa" />
        </div>
      )}

      {(f === "muro" || f === "botto") && <Muro testo={vivo.testo} botto={f === "botto"} esce={vivo.esce} />}

      {vivo.treno && (
        <>
          <Scie />
          <div className="treno" aria-hidden>
            <div className="cassa"><div className="finestrini" /><div className="fascia" /><div className="giunti" /><div className="carrelli" /></div>
            <div className="muso"><div className="parabrezza" /><div className="fanale" /><div className="fanale due" /></div>
            <div className="faro" />
          </div>
        </>
      )}

      {f === "botto" && !vivo.esce && (
        <>
          <div className="bianco" />
          <div className="anello" /><div className="anello due" /><div className="anello tre" />
          <Coriandoli />
        </>
      )}
    </div>
  );
}
