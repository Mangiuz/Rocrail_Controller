import { useEffect, useMemo, useState } from "react";
import { Paletta } from "./Tabellone";
import type { Turno } from "./useEliminacode";

/*
  ANNUNCIO A TUTTO SCHERMO per ogni nuovo allievo, tutto a palette come un
  tabellone delle partenze. Durata: config.allievo.annuncioSec.
    0,0 s  un'onda di palette ambra attraversa lo schermo e scopre l'annuncio
    0,9 s  le cifre giganti, a tutta pagina, fanno un giro completo e si fermano sul numero nuovo
    ~2,6 s due lampi ambra, le cifre si accendono e pulsano
    fine   seconda onda di palette, poi torna la plancia
  Tutto sta sopra l'80 % dell'altezza: in basso alcuni televisori tagliano.
*/
const CIFRE = "0123456789";
const COLONNE = 16, RIGHE = 9;          // tessere dell'onda (16 x 9 = proporzione del televisore)

/** Quanti scatti servono per andare da a a z, facendo almeno passiMin scatti (si gira sempre in avanti). */
function passiGiro(a: number, z: number, L: number, passiMin: number) {
  const d = (z - a + L) % L;
  return d + Math.ceil(Math.max(0, passiMin - d) / L) * L;
}
const PARTENZA = 900, SCATTO = 115, MIN_CIFRA = (i: number) => 10 + i * 4;

/** Fa girare una paletta da un carattere all'altro passando per tutti quelli in mezzo. */
function useGiro(finale: string, iniziale: string, alfabeto: string, partenza: number, passiMin: number, ms: number) {
  const [c, setC] = useState(iniziale);
  useEffect(() => {
    const L = alfabeto.length;
    const a = Math.max(0, alfabeto.indexOf(iniziale)), z = Math.max(0, alfabeto.indexOf(finale));
    const passi = passiGiro(a, z, L, passiMin);
    const timer: number[] = [];
    for (let k = 1; k <= passi; k++)
      timer.push(window.setTimeout(() => setC(alfabeto[(a + k) % L]), partenza + k * ms));
    return () => timer.forEach(clearTimeout);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return c;
}

function Cifra({ da, a, i }: { da: string; a: string; i: number }) {
  // un giro completo (o più) delle cifre: la seconda cifra si ferma per ultima
  const ora = useGiro(a, CIFRE.includes(da) ? da : "0", CIFRE, PARTENZA, MIN_CIFRA(i), SCATTO);
  return <div className="paletta-grande"><Paletta c={ora} ms={110} /></div>;
}

function Onda({ chiude }: { chiude?: boolean }) {
  const tessere = useMemo(() => Array.from({ length: COLONNE * RIGHE }, (_, k) => k), []);
  return (
    <div className={"onda " + (chiude ? "chiude" : "")} aria-hidden>
      {tessere.map(k => {
        const x = k % COLONNE, y = Math.floor(k / COLONNE);
        const d = chiude ? (COLONNE - 1 - x + y) : (x + y);
        return <i key={k} style={{ animationDelay: d * 32 + "ms" }} />;
      })}
    </div>
  );
}

export function Annuncio({ turno, secondi }: { turno: Turno; secondi: number }) {
  const [vivo, setVivo] = useState<{ giro: number; da: string; a: string; fermo: boolean; esce: boolean } | null>(null);

  useEffect(() => {
    if (!turno.avanti || !secondi) return;
    const durata = Math.max(5, secondi) * 1000;
    // le cifre si accendono quando l'ultima si è fermata
    const da = turno.vecchio.padStart(turno.testo.length, "0");
    const passi = Math.max(...turno.testo.split("").map((c, i) =>
      passiGiro(CIFRE.includes(da[i]) ? CIFRE.indexOf(da[i]) : 0, Math.max(0, CIFRE.indexOf(c)), 10, MIN_CIFRA(i))));
    const fermo = PARTENZA + passi * SCATTO + 150;
    setVivo({ giro: turno.avanti, da: turno.vecchio, a: turno.testo, fermo: false, esce: false });
    const t1 = setTimeout(() => setVivo(v => v && { ...v, fermo: true }), fermo);
    const t2 = setTimeout(() => setVivo(v => v && { ...v, esce: true }), durata - 1000);
    const t3 = setTimeout(() => setVivo(null), durata);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [turno.avanti]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!vivo) return null;
  const da = vivo.da.padStart(vivo.a.length, "0");
  return (
    <div key={vivo.giro} className={"annuncio " + (vivo.esce ? "esce" : "")} role="alert" aria-live="assertive">
      <div className="annuncio-fondo reticolo" />
      <div className="annuncio-banda alta" />
      <div className="annuncio-banda bassa" />

      <div className={"annuncio-numero " + (vivo.fermo ? "acceso" : "")}>
        {vivo.a.split("").map((c, i) => <Cifra key={i} da={da[i]} a={c} i={i} />)}
      </div>

      {vivo.fermo && <div className="annuncio-lampo" />}
      <Onda />
      {vivo.esce && <Onda chiude />}
    </div>
  );
}
