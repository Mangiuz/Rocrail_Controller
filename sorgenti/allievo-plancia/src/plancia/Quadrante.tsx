import type { Turno } from "./useEliminacode";

/* Tachimetro in stile display di cabina (DMI): scala 0–99 su 270°, lancetta sul numero dell'allievo. */
const C = 200, INIZIO = 135, AMPIEZZA = 270;
const ang = (v: number) => INIZIO + (Math.max(0, Math.min(99, v)) / 99) * AMPIEZZA;
const pt = (a: number, r: number) => { const t = (a * Math.PI) / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; };
function arco(a0: number, a1: number, r: number) {
  const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** Una cifra a rullo, come un contachilometri: la colonna 0–9 scorre fino alla cifra giusta. */
function Cifra({ c }: { c: string }) {
  const d = /\d/.test(c) ? +c : null;
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top">
      {d === null ? <span className="block h-[1em] leading-none text-[var(--grigio)]">{c}</span> : (
        <span className="absolute left-0 top-0 flex flex-col transition-transform duration-[1100ms] ease-[cubic-bezier(.3,1.35,.5,1)]"
          style={{ transform: `translateY(${-d}em)` }}>
          {Array.from({ length: 10 }, (_, i) => <span key={i} className="block h-[1em] leading-none">{i}</span>)}
        </span>
      )}
    </span>
  );
}

export function Quadrante({ turno }: { turno: Turno }) {
  const v = turno.numero ?? 0, a = ang(v), fine = INIZIO + AMPIEZZA;
  const tacche = [];
  for (let i = 0; i <= 99; i++) {
    const big = i % 10 === 0, mid = i % 5 === 0;
    const [x0, y0] = pt(ang(i), big ? 150 : mid ? 158 : 163), [x1, y1] = pt(ang(i), 172);
    tacche.push(<line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={i <= v && turno.numero !== null ? "#FFB000" : big ? "#C9D4E3" : "#4A5D78"}
      strokeWidth={big ? 3.2 : mid ? 2 : 1.2} />);
    if (big) { const [tx, ty] = pt(ang(i), 136); tacche.push(<text key={"t" + i} x={tx} y={ty} fill="#8A9BB3" fontSize="15" fontWeight="700"
      textAnchor="middle" dominantBaseline="central" fontFamily="JetBrains Mono, monospace">{i}</text>); }
  }
  return (
    <div className="relative aspect-square h-full">
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <filter id="aloneAmbra" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle cx={C} cy={C} r="196" fill="#050A12" stroke="#1E2E45" strokeWidth="2" />
        <circle cx={C} cy={C} r="184" fill="none" stroke="#101C2E" strokeWidth="14" />
        <path d={arco(INIZIO, fine, 182)} fill="none" stroke="#1A2940" strokeWidth="8" strokeLinecap="butt" />
        {turno.numero !== null && <path d={arco(INIZIO, Math.max(INIZIO + .5, a), 182)} fill="none" stroke="#FFB000" strokeWidth="8"
          filter="url(#aloneAmbra)" style={{ transition: "d 1.1s cubic-bezier(.3,1.35,.5,1)" }} />}
        {tacche}
        {/* lancetta: solo la parte esterna, così non copre il numero */}
        <g style={{ transform: `rotate(${turno.numero === null ? INIZIO : a}deg)`, transformOrigin: "200px 200px",
          transition: "transform 1.1s cubic-bezier(.3,1.35,.5,1)" }}>
          <path d="M318 200 L376 196 L382 200 L376 204 Z" fill="#FFB000" filter="url(#aloneAmbra)" />
          <circle cx="318" cy="200" r="4" fill="#FFD37A" />
        </g>
        <circle cx={C} cy={C} r="118" fill="#08101C" stroke="#22344D" strokeWidth="2" />
        {/* lampo a ogni nuovo allievo */}
        <circle key={turno.scatti} cx={C} cy={C} r="118" fill="none" stroke="#FFB000" strokeWidth="6" className={turno.scatti ? "anim-lampo" : "opacity-0"} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="etichetta !text-[.95rem] !tracking-[0.22em] text-[var(--ambra)]">N° allievo</span>
        <span className="mono my-1 text-[6.8rem] font-extrabold leading-none text-[var(--ambra)] [filter:drop-shadow(0_0_1.2rem_rgba(255,176,0,.5))]">
          {turno.testo.split("").map((c, i) => <Cifra key={i} c={c} />)}
        </span>
        <span className="mono text-[.95rem] text-[var(--grigio)]">
          {turno.aggiornato ? `agg. ${turno.aggiornato.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })}` : "\u00a0"}
        </span>
      </div>
    </div>
  );
}
