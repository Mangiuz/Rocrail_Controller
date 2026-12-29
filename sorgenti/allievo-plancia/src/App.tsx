import { useEffect } from "react";
import { motore } from "@/motore/motore.js";
import { useLinea } from "@/plancia/useLinea";
import { useEliminacode } from "@/plancia/useEliminacode";
import { Tabellone } from "@/plancia/Tabellone";
import { Annuncio } from "@/plancia/Annuncio";
import { QuadroLinea } from "@/plancia/QuadroLinea";
import { Testata } from "@/plancia/Testata";

/* ======================================================================
   PLANCIA ALLIEVO MACCHINISTA
   In alto: titolo e numero dell'allievo su un tabellone a palette.
   Sotto: tutta la linea in tempo reale. Il bordo basso resta libero perché
   alcuni monitor lo tagliano.
   ====================================================================== */
export default function App() {
  const { stato, giro } = useLinea();
  const cfg = motore.config;
  const turno = useEliminacode(cfg.allievo);

  // puntatore nascosto finché non si muove il mouse; doppio clic = schermo intero
  useEffect(() => {
    let t = 0;
    const muovi = () => { document.body.classList.add("mouse"); clearTimeout(t); t = window.setTimeout(() => document.body.classList.remove("mouse"), 3000); };
    const schermo = () => { const d = document; if (!d.fullscreenElement) d.documentElement.requestFullscreen?.().catch(() => {}); else d.exitFullscreen?.(); };
    addEventListener("pointermove", muovi); addEventListener("dblclick", schermo);
    return () => { removeEventListener("pointermove", muovi); removeEventListener("dblclick", schermo); };
  }, []);
  useEffect(() => { document.title = `${cfg.allievo.titolo} · ${stato.titolo || "Plancia"}`; }, [stato.titolo, cfg.allievo.titolo]);

  const [riga1, ...resto] = (cfg.allievo.titolo || "ALLIEVO MACCHINISTA").split(" ");
  return (
    <div className="flex h-full flex-col gap-5 px-7 pb-[3.4rem] pt-5">
      <Testata stato={stato} turno={turno} titolo={stato.titolo} logo={cfg.logo} />

      <section className="grid h-[25rem] flex-none grid-cols-[1fr_auto] gap-5">
        <div className="pannello relative flex flex-col justify-center overflow-hidden px-12">
          {/* passata di luce ambra a ogni nuovo allievo */}
          {turno.scatti > 0 && <div key={turno.scatti} className="anim-passata pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(90deg,transparent 0%,rgba(255,176,0,.16) 45%,rgba(255,211,122,.28) 50%,transparent 60%)" }} />}
          <div className="flex items-center gap-4">
            <span className="anim-rec h-[1rem] w-[1rem] rounded-full bg-[var(--rosso)] shadow-[0_0_.8rem_var(--rosso)]" />
            <span className="etichetta !text-[1.5rem] !tracking-[0.36em] text-[var(--bianco)]">{cfg.allievo.sopra}</span>
          </div>
          <h1 className="mt-3 font-extrabold uppercase leading-[0.86] tracking-[0.01em]">
            <span className="block text-[7.6rem] text-[var(--bianco)]">{riga1}</span>
            <span className="block text-[7.6rem] text-[var(--ambra)] [text-shadow:0_0_2.4rem_rgba(255,176,0,.35)]">{resto.join(" ")}</span>
          </h1>
          <div className="mt-5 flex items-center gap-5">
            <span className="h-[0.35rem] w-[9rem] bg-[var(--ambra)]" />
            {cfg.allievo.sotto && <span className="text-[1.6rem] font-medium text-[var(--grigio)]">{cfg.allievo.sotto}</span>}
          </div>
        </div>

        <div className="pannello h-full"><Tabellone turno={turno} /></div>
      </section>

      {!!stato.inLinea?.length && (
        <div className="-my-1 flex flex-none items-center gap-3 overflow-hidden whitespace-nowrap">
          <span className="etichetta mr-2">In marcia</span>
          {stato.inLinea.slice(0, 8).map((t, i) => (
            <span key={i} className="flex items-center gap-2 border-l-[0.22rem] border-[var(--rosso)] bg-[#0A1424] px-3 py-1 text-[1.3rem] font-semibold">
              <span className="text-[var(--bianco)]">{t.treno}</span><span className="text-[var(--grigio)]">{t.dove}</span>
            </span>
          ))}
        </div>
      )}

      <QuadroLinea stato={stato} giro={giro} />

      <Annuncio turno={turno} secondi={cfg.allievo.annuncioSec}
        stile={(new URLSearchParams(location.search).get("annuncio") || cfg.allievo.annuncioStile) === "giro" ? "giro" : "colpo"} />
    </div>
  );
}
