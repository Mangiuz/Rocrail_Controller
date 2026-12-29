import { useEffect, useState } from "react";
import type { Turno } from "./useEliminacode";

/*
  Numero dell'allievo su un tabellone a palette, come quelli delle stazioni.
  Ogni cifra è una paletta divisa a metà: quando cambia, la metà alta con la
  cifra vecchia cade in avanti e scopre quella nuova.
*/
const DURATA = 620;   // ms di una caduta

export function Paletta({ c, ms = DURATA }: { c: string; ms?: number }) {
  const [ora, setOra] = useState(c);
  const [prima, setPrima] = useState(c);
  const [giro, setGiro] = useState(0);
  useEffect(() => {
    if (c === ora) return;
    setPrima(ora); setOra(c); setGiro(g => g + 1);
    const t = setTimeout(() => setPrima(c), ms);
    return () => clearTimeout(t);
  }, [c]);   // eslint-disable-line react-hooks/exhaustive-deps
  const gira = prima !== ora;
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
