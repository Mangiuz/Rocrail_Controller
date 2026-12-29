# Plancia ALLIEVO MACCHINISTA (sorgenti)

Sorgenti di `web/allievo-plancia.html`: la schermata per il televisore con il numero dell'allievo macchinista e la linea in tempo reale, in stile display di cabina.

Costruita con la skill **web-artifacts-builder** (React 18 + TypeScript + Tailwind CSS + shadcn/ui, impacchettata da Parcel in un solo file HTML).

## Struttura

| File | Cosa contiene |
|---|---|
| `configurazione.html` | Le regolazioni (titolo, eliminacode, nomi delle stazioni…). Finiscono leggibili in cima alla pagina finale |
| `src/motore/motore.js` | Il motore preso da `web/linea.html`: legge `plan.xml`, ascolta il WebSocket di Rocrail, simula la demo e disegna la linea |
| `src/plancia/useLinea.ts` | Aggancio React al motore |
| `src/plancia/useEliminacode.ts` | Legge il numero dall'eliminacode di fremo-er.it, oppure dalla tastiera se la sorgente è vuota |
| `src/plancia/Tabellone.tsx` | Numero dell'allievo su un tabellone a palette (stile e animazione in `src/index.css`) |
| `src/plancia/AnnuncioPazzo.tsx`, `suoni.ts` | Annuncio "pazzo" (passaggio a livello, treno, muro di palette, botto) e i suoi suoni |
| `src/plancia/Annuncio.tsx` | Annuncio a tutto schermo a palette per ogni nuovo allievo (stile in `src/index.css`) |
| `src/plancia/Testata.tsx` | Titolo, spie di stato, ora del plastico |
| `src/plancia/QuadroLinea.tsx` | Il quadro di linea, con legenda e avviso di scollegamento |
| `src/App.tsx` | La disposizione della plancia |
| `costruisci.sh` | Compila e scrive `web/allievo-plancia.html` e `demo/allievo-plancia-demo.html` |

## Compilare

Serve Node 18 o più recente e pnpm.

```bash
bash costruisci.sh
```

Per modificare la grafica e vederla subito nel browser: `pnpm dev`, poi aprite l'indirizzo che compare con `?demo=1` in fondo.

## Note

- Per cambiare titolo, eliminacode o nomi **non serve ricompilare**: si modifica il blocco `CONFIG_PAGINA` in cima a `web/allievo-plancia.html` con un editor di testo. Per tenerlo anche nelle prossime compilazioni, cambiatelo anche in `configurazione.html`.
- Il motore è una copia del codice di `linea.html`: se correggete il disegno della linea lì, ricopiate qui la parte cambiata.
- `package.json` fissa `@lezer/lr` alla 1.4.2: con le versioni più recenti Parcel si ferma con "Undefined dialect json specified".
