import { Badge } from "@/components/ui/badge";
import type { StatoLinea } from "@/motore/motore.js";
import type { Turno } from "./useEliminacode";

type Colore = "verde" | "ambra" | "rosso" | "spento";
const COLORI: Record<Colore, string> = { verde: "#2BE38B", ambra: "#FFB000", rosso: "#FF4D2E", spento: "#3B4D66" };

/** Spia di stato: tessera squadrata con il led a sinistra. */
function Spia({ colore, testo, lampeggia }: { colore: Colore; testo: string; lampeggia?: boolean }) {
  return (
    <Badge variant="outline" className="gap-3 rounded-none border-[var(--riga)] bg-[#0A1424] px-4 py-2 text-[1.1rem] font-semibold uppercase tracking-[0.16em] text-[var(--bianco)]">
      <span className={"h-[0.8rem] w-[0.8rem] " + (lampeggia ? "anim-rec" : "")}
        style={{ background: COLORI[colore], boxShadow: colore === "spento" ? "none" : `0 0 .7rem ${COLORI[colore]}` }} />
      {testo}
    </Badge>
  );
}

export function Testata({ stato, turno, titolo, logo }: { stato: StatoLinea; turno: Turno; titolo: string; logo: string }) {
  const ora = stato.ora ?? new Date();
  const hhmm = ora.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
  const rete: [Colore, string, boolean] = stato.link === "live" ? ["verde", stato.demo ? "Demo" : "Rocrail", false]
    : stato.link === "connecting" ? ["ambra", "Collegamento", false] : ["rosso", "Rocrail scollegato", true];
  return (
    <header className="flex flex-none items-center gap-6 border-b border-[var(--riga)] pb-3">
      {logo && <img src={logo} alt="" className="h-[3.4rem] max-w-[8rem] object-contain" onError={e => { e.currentTarget.style.display = "none"; }} />}
      <div className="flex flex-col leading-none">
        <span className="text-[2.5rem] font-bold uppercase tracking-[0.04em] text-[var(--bianco)]">{titolo}</span>
      </div>
      <span className="flex-1" />
      <Spia colore={rete[0]} testo={rete[1]} lampeggia={rete[2]} />
      <Spia colore={stato.power === false ? "rosso" : stato.power ? "verde" : "spento"} testo={stato.power === false ? "Tensione spenta" : "Tensione"} lampeggia={stato.power === false} />
      {turno.remoto && <Spia colore={turno.ok ? "verde" : "rosso"} testo={turno.ok ? "Eliminacode" : "Eliminacode non risponde"} lampeggia={!turno.ok} />}
      <div className="ml-4 flex items-baseline gap-3 border-l-[0.22rem] border-[var(--ambra)] pl-4">
        <span className="mono text-[3rem] font-bold leading-none text-[var(--bianco)]">{hhmm}</span>
        <span className="etichetta !text-[.9rem] !tracking-[0.2em]">{stato.ora ? "ora del plastico" : "ora"}</span>
      </div>
    </header>
  );
}
