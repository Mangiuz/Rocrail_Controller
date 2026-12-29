import type { ConfigAllievo } from "@/motore/motore.js";

export type StileAnnuncio = "pazzo" | "colpo" | "giro";

/** Stile dell'annuncio: ?annuncio=... nell'indirizzo vince sulla configurazione. */
export function stileAnnuncio(c: ConfigAllievo): StileAnnuncio {
  const s = new URLSearchParams(location.search).get("annuncio") || c.annuncioStile;
  return s === "giro" || s === "colpo" ? s : "pazzo";
}
