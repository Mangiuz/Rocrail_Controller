import { useEffect, useRef, useState } from "react";
import { motore, type StatoLinea } from "@/motore/motore.js";

/** Il quadro di tutta la linea, disegnato dal motore (lo stesso di linea.html) dentro questo riquadro. */
export function QuadroLinea({ stato, giro }: { stato: StatoLinea; giro: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [dim, setDim] = useState({ w: 1600, h: 500 });
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setDim({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  const disegno = stato.pronto ? motore.lineaSVG(dim.w, dim.h) : null;
  void giro;   // ridisegno a ogni messaggio di Rocrail

  const coperto = stato.link !== "live";
  const avviso = stato.link === "file" ? ["Aprite questa pagina dal server web di Rocrail", "Per esempio http://pc-rocrail/allievo-plancia.html, oppure ?demo=1"]
    : stato.link === "connecting" ? ["Collegamento a Rocrail…", "Il quadro compare appena Rocrail risponde."]
    : ["Rocrail non raggiungibile", "Il quadro mostra l'ultimo stato noto."];

  return (
    <section className="pannello reticolo flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-6 px-8 pt-4">
        <span className="etichetta text-[var(--bianco)]">Linea · tempo reale</span>
        <span className="h-px flex-1 bg-[var(--riga)]" />
        <Legenda colore="#3B4D66" testo="Libero" />
        <Legenda colore="#FFB000" testo="Itinerario" />
        <Legenda colore="#FF4D2E" testo="Occupato" />
        <Legenda colore="#E6E600" testo="Prenotato" />
      </header>
      <div ref={box} className="relative min-h-0 flex-1 px-6 pb-4 pt-2">
        {disegno && (
          <svg id="linea" className="h-full w-full" viewBox={disegno.vb} preserveAspectRatio="xMidYMid meet"
            style={{ fontFamily: "Barlow Condensed, sans-serif" }} dangerouslySetInnerHTML={{ __html: disegno.svg }} />
        )}
        {coperto && (
          <div className="absolute inset-0 grid place-items-center text-center"
            style={{ background: "repeating-linear-gradient(135deg,rgba(6,11,19,.82) 0 1.4rem,rgba(70,22,12,.72) 1.4rem 2.8rem)", animation: "tratteggio 3s linear infinite" }}>
            <div>
              <b className="block text-[2.6rem] font-bold uppercase tracking-wider text-[var(--rosso)]">{avviso[0]}</b>
              <span className="text-[1.5rem] text-[var(--bianco)]">{avviso[1]}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Legenda({ colore, testo }: { colore: string; testo: string }) {
  return (
    <span className="flex items-center gap-2 text-[1.05rem] font-semibold uppercase tracking-[0.18em] text-[var(--grigio)]">
      <i className="inline-block h-[0.4rem] w-[2rem]" style={{ background: colore }} />{testo}
    </span>
  );
}
