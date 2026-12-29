import { useEffect, useRef, useState } from "react";
import type { Turno } from "./useEliminacode";

/*
  Numero dell'allievo su un tabellone a palette, come quelli delle stazioni.
  Ogni cifra è una paletta divisa a metà: quando cambia, la metà alta con la
  cifra vecchia cade in avanti e scopre quella nuova.
*/
const DURATA = 620;   // ms di una caduta

/** forza: se cambia, la paletta gira anche quando la cifra resta la stessa (es. 20 → 21, la decina). */
export function Paletta({ c, ms = DURATA, forza = 0 }: { c: string; ms?: number; forza?: number }) {
  const [ora, setOra] = useState(c);
  const [prima, setPrima] = useState(c);
  const [giro, setGiro] = useState(0);        // 0 = ferma; altrimenti numero della caduta in corso
  const forzaPrima = useRef(forza);
  useEffect(() => {
    const forzata = forza !== forzaPrima.current; forzaPrima.current = forza;
    if (c === ora && !forzata) return;
    setPrima(ora); setOra(c); setGiro(g => Math.abs(g) + 1);
    const t = setTimeout(() => setGiro(g => -g), ms);     // negativo = caduta finita
    return () => clearTimeout(t);
  }, [c, forza]);   // eslint-disable-line react-hooks/exhaustive-deps
  const gira = giro > 0;
  return (
    <div className="paletta" style={{ ["--m" as string]: ms + "ms" }}>
      <div className="meta alta"><span>{ora}</span></div>
      <div className="meta bassa"><span>{gira ? prima : ora}</span></div>
      {gira && <div key={"a" + giro} className="meta alta cade"><span>{prima}</span></div>}
      {gira && <div key={"b" + giro} className="meta bassa scende"><span>{ora}</span></div>}
      <i className="cerniera" />
    </div>
  );
}

export function Tabellone({ turno }: { turno: Turno }) {
  return (
    <div className="relative flex h-full flex-col justify-center px-10">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="etichetta !text-[1.4rem] !tracking-[0.36em] text-[var(--ambra)]">Numero</span>
        <span className="mono text-[1.05rem] text-[var(--grigio)]">
          {turno.aggiornato ? `agg. ${turno.aggiornato.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}` : "\u00a0"}
        </span>
      </div>
      <div className="flex gap-4">
        {turno.testo.split("").map((c, i) => <Paletta key={i} c={c} />)}
      </div>
      {/* lampo sul bordo a ogni nuovo allievo */}
      {turno.scatti > 0 && <div key={turno.scatti} className="anim-lampo pointer-events-none absolute inset-0 border-[0.3rem] border-[var(--ambra)]" />}
    </div>
  );
}
