export interface StatoLinea {
  pronto: boolean; link: "connecting" | "live" | "offline" | "file"; demo: boolean; power: boolean | null; ora: Date | null; titolo: string;
  treni?: number; itinerari?: number; stazioni?: number; locomotive?: number;
  inLinea?: { treno: string; dove: string }[];
}
export interface ConfigAllievo { titolo: string; sopra: string; sotto: string; primo: number; sorgente: string; ogniSec: number; suono: boolean; annuncioSec: number; annuncioStile: string }
export const motore: {
  config: { titolo: string; logo: string; allievo: ConfigAllievo; [k: string]: unknown };
  avvia(): void;
  ascolta(f: () => void): () => void;
  lineaSVG(w: number, h: number): { svg: string; vb: string } | null;
  stato(): StatoLinea;
};
