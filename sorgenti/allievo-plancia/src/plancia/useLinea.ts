import { useEffect, useReducer } from "react";
import { motore } from "@/motore/motore.js";

/** Avvia il collegamento con Rocrail (o la demo) e ridisegna a ogni messaggio. */
export function useLinea() {
  const [giro, ridisegna] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const via = motore.ascolta(ridisegna);
    motore.avvia();
    const orologio = setInterval(ridisegna, 1000);   // l'ora del plastico avanza anche senza messaggi
    return () => { via(); clearInterval(orologio); };
  }, []);
  return { stato: motore.stato(), giro };
}
