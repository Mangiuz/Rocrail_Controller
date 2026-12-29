# Ferrovia Casalecchio Vignola: interfacce per Rocrail

Pagine web che si collegano direttamente a Rocrail, come Rocweb: leggono il piano da Rocrail, quindi quello che disegnate in Rocview compare da solo. Ogni pagina è un file unico, senza installare nulla.

## Struttura del repository

| Cartella | Contenuto |
|---|---|
| `web/` | Le pagine da copiare in `C:\Rocrail\web` |
| `plastico/` | `Consensi.xml` e `plan.xml` per i consensi di linea, da copiare in `C:\CasalecchioVignola` |
| `demo/` | Le stesse pagine bloccate in modalità demo, con simulatore: si aprono con doppio clic, senza Rocrail |
| `immagini/` | Le immagini originali di pannelli, leva e manopola dei regolatori (nelle pagine sono già incluse) |
| `sorgenti/` | Sorgenti delle pagine compilate (per ora `allievo-plancia`) |

## Contenuto

**Cartella `web`** → da copiare in `C:\Rocrail\web` (la cartella di Rocweb):

| File | A cosa serve | Indirizzo |
|---|---|---|
| `banco.html` + `banco.webmanifest` | Banco di stazione per i tablet dei posti di movimento | `http://<pc-rocrail>/banco.html?posto=Crespellano` |
| `linea.html` | Quadro di tutta la linea per il televisore (sola lettura) | `http://<pc-rocrail>/linea.html` |
| `dco.html` | Dirigente centrale: tutta la linea, itinerari multipli, consensi, allarmi | `http://<pc-rocrail>/dco.html` |
| `regolatore.html` + `regolatore.webmanifest` | Regolatore per smartphone, prima versione (leva) | `http://<pc-rocrail>/regolatore.html` |
| `regolatore2.html` + `regolatore2.webmanifest` | Regolatore per smartphone, seconda versione (manopola a zero centrale) | `http://<pc-rocrail>/regolatore2.html` |
| `bimbi.html` | Postazione bambini con pulsanti facilitati | `http://<pc-rocrail>/bimbi.html` |
| `allievo.html` | Quadro di linea per il televisore con il numero ALLIEVO MACCHINISTA in grande | `http://<pc-rocrail>/allievo.html` |
| `allievo-futuro.html` | Proposta: la stessa pagina con grafica futuristica, per stupire i visitatori | `http://<pc-rocrail>/allievo-futuro.html` |
| `allievo-plancia.html` | Plancia ALLIEVO MACCHINISTA in stile display di cabina (React) | `http://<pc-rocrail>/allievo-plancia.html` |

Nella stessa cartella mettete anche il vostro `logo.png`, che compare sul televisore.

**Cartella `plastico`** → da copiare in `C:\CasalecchioVignola` (solo per i consensi di linea, vedi sotto):

| File | A cosa serve |
|---|---|
| `Consensi.xml` | Modulo con le 13 uscite virtuali dei consensi |
| `plan.xml` | Il vostro piano con in più la riga del modulo Consensi. Fate prima una copia del vostro `plan.xml` |

Ogni pagina ha una demo con simulatore, che non tocca il plastico: aggiungete `?demo=1` all'indirizzo.

## Installazione

1. Copiate i file della cartella `web` in `C:\Rocrail\web`.
2. Avviate Rocrail come sempre. Il server web è già attivo sulla porta 80.
3. Sul tablet, telefono o televisore aprite l'indirizzo della pagina, per esempio `http://<indirizzo-pc-rocrail>/banco.html?posto=Crespellano`.
4. Per i consensi di linea seguite anche la "Preparazione in Rocrail" più sotto.

Le pagine usano lo stesso collegamento di Rocweb (`plan.xml` più il WebSocket "rcp"). I nomi delle stazioni (`nomi`), i posti (`posti`) e le tratte con consenso (`consensi`) sono scritti in cima a `banco.html`, `linea.html`, `allievo.html`, `dco.html`, `regolatore.html`, `regolatore2.html` e `bimbi.html`: se li cambiate, cambiateli in tutti allo stesso modo.

# Banco di stazione (banco.html)

## Indirizzi utili

| Indirizzo | Effetto |
|---|---|
| `banco.html?posto=Bazzano` | Posto di movimento di Bazzano: Bazzano, Savignano e Bivio sullo stesso quadro |
| `banco.html?stazione=Bazzano` | Solo la stazione di Bazzano |
| `banco.html?z=4` | Stessa cosa, per numero di livello |
| `banco.html?stazione=Bazzano&ruolo=pubblico` | Quadro in sola lettura, senza comandi |
| `banco.html?demo=1` | Demo con simulatore, senza toccare il plastico |
| `banco.html` | Chiede la stazione e se la ricorda su quel tablet |

Stazioni del vostro piano: Casalecchio, Crespellano, Muffa, Bazzano, Savignano, Bivio, Vignola.

## Uso

Il tablet mostra solo il quadro sinottico della stazione, come un banco ACEI FS.

- **Itinerari**: toccate il binario di inizio (la finestrella si mette a lampeggiare e le possibili destinazioni si contornano), poi il binario di fine. Le targhe nere ai bordi (per esempio "Casalecchio") sono i pulsanti della linea verso la stazione vicina. "Annulla itinerario" in basso annulla la scelta.
- **Deviatoi**: un tocco inverte il deviatoio. La targhetta sotto indica il numero e N (normale) o R (rovescio). Lampeggia finché Rocrail non conferma.
- **Passaggi a livello**: toccate il PL e scegliete "Abbassa barriere" o "Alza barriere".
- **Segnali ad ala**: toccate il segnale per via impedita, via libera o rallentamento (quest'ultimo solo sui segnali a 3 aspetti).
- **Pulsanti del quadro**: le uscite Rocrail (per esempio "Modo manovra" a Bazzano) sono pulsanti con spia, al loro posto sul quadro.
- **Binari**: pressione lunga su un binario per chiuderlo, riaprirlo, fermare o far ripartire il treno.
- **Alt stazione** e **Alt generale**: funghi rossi in alto, da tenere premuti. "Riapri" compare quando la stazione è chiusa.
- **Comandi di stazione** (per esempio RESETSW): tasti in basso a destra. Se agiscono anche su altre stazioni hanno il simbolo ⚠ e vanno tenuti premuti.
- Il display ambra in basso riporta i messaggi e gli esiti dei comandi.

Se il server cade, il quadro si copre di tratteggio, la spia Rete lampeggia rossa e i comandi si spengono. Al ritorno il banco rilegge tutto `plan.xml`.

## Posti di movimento

Un tablet può comandare più stazioni. I posti sono impostati in cima a `banco.html`:

- **Casalecchio**: Casalecchio
- **Crespellano**: Crespellano e Muffa
- **Bazzano**: Bazzano, Savignano e Bivio
- **Vignola**: Vignola

Aprite `banco.html?posto=Crespellano` e così via. Le stazioni dello stesso posto compaiono sullo stesso quadro, disposte come nella vista moduli di Rocview.

## Consensi di linea

Chi manda un treno verso il posto successivo deve prima chiedergli il consenso. Le tratte sono in cima al file (`consensi`): Casalecchio–Crespellano, Crespellano–Bazzano, Bazzano–Vignola, in tutti e due i sensi.

- In basso a destra c'è un tasto per ogni tratta: "Chiedi consenso a Bazzano".
- Sul tablet dell'altro posto suona un campanello e il tasto lampeggia: "Crespellano chiede consenso". Toccandolo si concede o si rifiuta.
- Senza consenso, gli itinerari verso la linea e le partenze verso quel posto non si possono dare. Il display lo dice.
- Il consenso si libera da solo quando il treno arriva nel posto che l'ha concesso. Chi l'ha ricevuto può rinunciarvi, chi l'ha dato può revocarlo se non c'è un treno in viaggio.
- La spia sulla targa della linea mostra lo stato: ambra lampeggiante richiesta, verde consenso ricevuto, azzurro consenso dato.
- **Inserire o disinserire**: ingranaggio, "Consensi di linea". Vale per tutti i tablet.

I consensi vincolano i comandi dati dai banchi. I treni che Rocrail muove da solo in automatico non li guardano.

### Preparazione in Rocrail (una volta sola)

I tablet si scambiano richieste e consensi attraverso 13 uscite virtuali di Rocrail, che non comandano niente sul plastico.

1. In Rocview aggiungete una centrale virtuale: Proprietà di Rocrail, Centrali, Aggiungi, libreria **virtual**, ID **VIRT**. Si affianca alla vostra LocoNet senza toccarla.
2. Copiate `Consensi.xml` (cartella `plastico` del pacchetto) nella cartella del plastico (`C:\CasalecchioVignola`).
3. Sostituite `plan.xml` con quello allegato (fatene prima una copia). È identico al vostro, con in più la riga del modulo Consensi.
4. Riavviate Rocrail. Tra i moduli compare "Consensi" con le uscite `CONS_...`.

Se cambiate i posti o le tratte, i nomi delle uscite cambiano: `CONS_<POSTO>_<POSTO>_RIC` e `CONS_<POSTO>_<POSTO>_OK`, più `CONS_ATTIVO`. Nelle impostazioni del banco trovate l'elenco di quelle che mancano.

## Partenza

Pressione lunga su un binario occupato, poi "Partenza…". Si sceglie il binario di destinazione tra tutte le stazioni della linea; Rocrail calcola il percorso e porta il treno in automatico (comando `gotoblock`). Le destinazioni irraggiungibili, occupate o senza consenso sono spente con il motivo. Serve la modalità automatica di Rocrail accesa.

## Regolatore di manovra

- Si apre dal tasto **Manovra** in basso, oppure con una pressione lunga su un binario occupato e poi "Manovra".
- Si può scegliere **qualunque locomotiva dell'archivio di Rocrail**: prima quelle nelle stazioni del proprio posto, poi tutte le altre, con indirizzo e posizione. C'è una casella per cercare per nome o indirizzo. Toccando il nome della loco nel regolatore si cambia loco.
- La velocità arriva fino alla massima impostata in Rocrail per la loco (V max), senza limiti del banco.
- Nelle impostazioni (ingranaggio) si sceglie il tipo di regolatore:
  - **Leva a scorrimento**: leva verticale, tasti + e −, Avanti/Indietro e Luci.
  - **Manopola**: trasformatore compatto in stile anni '60. La leva scende dal perno sulla scala 0–10, il cursore in basso sceglie il senso di marcia, la spia LUCI accende le luci e un tocco sul perno ferma la loco.
- F1–F4 sono le funzioni della loco. **Ferma** porta subito la velocità a zero; chiudere il regolatore ferma la loco.
- Il cambio di senso ferma sempre prima la loco. Se la loco era in automatico, il banco la toglie dall'automatico.
- Se scegliete una loco che non è nelle stazioni del vostro posto, il display lo segnala.
- Il tasto ⇆ sposta il regolatore sull'altro lato del quadro.

Attenzione: se cade il collegamento con Rocrail mentre la loco si muove, il banco non può fermarla. Il regolatore lo segnala; in quel caso usate l'alt generale da Rocview o dalla centrale.

## Deviatoio fuori servizio

Pressione lunga su un deviatoio: "Metti fuori servizio" o "Rimetti in servizio". Il banco usa il comando "fuori servizio" di Rocrail, quindi nessun itinerario che passa di lì può essere formato, né dal banco né da Rocrail in automatico. Sul quadro il deviatoio ha una croce rossa e la targhetta rossa "FS".

## Regolazioni in cima al file

- `plChiuso`: lo stato Rocrail che significa barriere abbassate. È impostato su `"turnout"`. Provate un PL: se le barriere sul quadro fanno il contrario di quelle vere, cambiatelo in `"straight"`.
- `nomi`: nomi da mostrare per i moduli che in Rocrail hanno una sigla (CAS, BAZ, SAV). Va tenuto uguale in `linea.html`.
- `targhe`: se la targa di una stazione vicina finisce sul lato sbagliato del quadro, indicate il connettore giusto, per esempio `{ "Bivio>Savignano": "BLB_tk2" }`.
- `pin`, `staleSec`: vedi sotto.

## Ruoli e sicurezza

Il banco aggiunge a ogni comando `controlcode` e `slavecode`, come Rocweb. La protezione vera la fa Rocrail:

1. In Rocrail impostate un control code (nel vostro `rocrail.ini` è vuoto, sezione `<tcp controlcode="" ...>`).
2. Inseritelo solo nelle impostazioni dei tablet dei capistazione.
3. I tablet del pubblico restano con `ruolo=pubblico` e senza codice.

Per impedire a chi passa di cambiare ruolo dal tablet, impostate un PIN in cima al file: `pin: "1234"`.

## Kiosk

Rocrail serve le pagine in http nella rete locale, quindi l'installazione come app vera (PWA) non è disponibile su tutti i browser. Soluzioni affidabili:

- **Android**: Fully Kiosk Browser con l'indirizzo del banco come pagina iniziale.
- **iPad**: Safari, "Aggiungi a Home", poi Accesso guidato.

Il pulsante con le quattro frecce mette il banco a schermo intero.

## Da verificare sul vostro Rocrail

- Il banco chiede lo stato a Rocrail ogni 10 s (`<sys cmd="getstate"/>`). Se in 30 s non arriva nessun messaggio, considera il collegamento perso. Se vedete ricollegamenti continui con Rocrail acceso, alzate `staleSec` in cima al file.
- `st test` posiziona scambi e segnali ma non blocca l'itinerario. Il blocco lo fa Rocrail quando instrada un treno in automatico.

## Da sistemare nel piano (trovato nel backup)

- Indirizzo sensore 328 usato due volte: CAS_fb6 e VGN_fb1.
- Indirizzo loco 21 condiviso da "ALn668 FSF" e "22_copy"; E645 004 e 22_copy risultano entrambe su CRE_BIN1.
- Tutti i blocchi e le loco hanno lunghezza 0: inseritele in Rocview per avere il controllo "il treno ci sta".
- Sensori con indirizzo 0: CRE_fb5, SAV_fb1, SAV_fb2, fb1 (Bazzano).
- BAZ_RESETSW muove anche 12 scambi di altre stazioni: il banco lo segnala sul tasto.
- Il modulo Vignola è registrato con percorso assoluto (`C:\CasalecchioVignola\Vignola.xml`).
- Nessun distretto di alimentazione: per questo "Alt stazione" ferma le loco invece di togliere tensione.

## Nomi sul banco

I nomi vengono dagli id Rocrail (`CRE_BIN1` diventa "Bin. 1", `CAS_sw10` "Dev. 10"). Per un nome diverso compilate la descrizione dell'oggetto in Rocview: il banco la usa al posto dell'id.

## Stile grafico

- **Tablet**: banco a luci su fondo scuro. I binari sono file di lampadine: spente grigio fumo, bianche per l'itinerario, rosse per l'occupazione, ambra per la prenotazione. Il ramo del deviatoio non in uso resta spento e staccato; sui deviatoi non ci sono scritte (il fuori servizio si vede dalla croce rossa).
- **Televisore**: due stili a scelta con `tema` in cima a `linea.html` (o aggiungendo `?tema=` all'indirizzo):
  - `acc` (predefinito): ACC moderno su fondo nero, binari grossi a tinta piena (grigio libero, verde itinerario, rosso occupato, giallo prenotato), giunti isolanti ai capi dei blocchi, segnali a testa luminosa e nomi dei treni in grande. Pensato per essere letto da lontano.
  - `tavola`: tavola d'impianto a china su carta, con cartiglio.

Il disegno dei simboli è lo stesso codice nelle due pagine; cambia solo il tema (`TEMI.acei`, `TEMI.acc`, `TEMI.tavola`).

## Quadro di linea per il televisore (linea.html)

Pagina di sola lettura con tutta la linea a schermo intero, pensata per un televisore 16:9. Non manda comandi a Rocrail.

- Copiate `linea.html` in `C:\Rocrail\web` accanto a `banco.html`.
- Copiate nella stessa cartella il vostro logo con il nome `logo.png`. Compare nel bordo sinistro dell'intestazione; se il file manca, lo spazio resta vuoto.
- Sul televisore aprite `http://<pc-rocrail>/linea.html`. Per la demo: `linea.html?demo=1`.
- I moduli sono disposti come nella vista moduli di Rocview (posizioni prese da Rocrail), su un unico quadro a mosaico che riempie lo schermo.
- Il puntatore sparisce da solo. Doppio clic per lo schermo intero.

Regolazioni in cima al file:

- `tema`: `acc` oppure `tavola`.
- `titolo`: testo della targa in alto, ora "Ferrovia Casalecchio Vignola".
- `logo`: nome del file del logo (vuoto = nessuno spazio per il logo).
- `cartiglio`: le righe del cartiglio in basso a destra (la prima è il titolo).
- `stazioni`: per mostrarne solo alcune, per esempio `["Casalecchio","Crespellano","Bazzano"]`.
- `ruota`: se un modulo girato in Rocview (come Vignola) appare al contrario sul televisore, scrivete `{ "Vignola": 180 }`.

Per il televisore serve un browser che possa restare acceso a schermo intero: un mini PC o una chiavetta con Chrome in modalità kiosk (`chrome --kiosk http://<pc-rocrail>/linea.html`), oppure una TV o un box Android con Fully Kiosk Browser. Disattivate lo spegnimento automatico dello schermo del televisore.

## Regolatore per smartphone (regolatore.html)

Una pagina che trasforma il telefono in un trasformatore, senza tracciato. Pannello e leva sono le immagini fornite dall'associazione, già incluse nel file.

- Copiate `regolatore.html` e `regolatore.webmanifest` in `C:\Rocrail\web` e sul telefono aprite `http://<pc-rocrail>/regolatore.html`. Per la demo: `regolatore.html?demo=1`.
- **Leva**: si trascina il manico (o il nasello in alto). Il nasello percorre la scala rossa: tutta a sinistra = fermo, tutta a destra = velocità massima della loco in Rocrail. Un tocco sulla testa della leva ferma subito la loco. La leva ha la precedenza: se il dito è sul manico, si muove la leva anche se sotto c'è una levetta.
- **Deviatore in basso**: toccate a sinistra o a destra. Il cursore si sposta e si accende la freccia del senso di marcia. Cambiando senso la loco si ferma.
- **Spie in alto**: MARCIA si accende rossa quando la loco si muove; LUCI si tocca per accendere e spegnere le luci (F0).
- **F1–F4**: fila di levette metalliche su una striscia d'alluminio sopra la scritta; su = accesa (spia verde accanto), giù = spenta.
- **Cambio loco**: tre tocchi rapidi sulla targhetta rossa col nome, in alto. Si apre l'archivio completo delle locomotive di Rocrail con ricerca per nome o indirizzo. Il telefono ricorda l'ultima loco usata.
- **Tutto schermo**: pulsante in alto a destra. Il telefono lo ricorda e la volta dopo torna a tutto schermo al primo tocco. Su iPhone: menu Condividi, "Aggiungi a Home", e aprite il regolatore dall'icona.
- Se lo schermo si spegne o si passa a un'altra app, la loco viene fermata (`fermaInPausa` in cima al file).
- Se un altro regolatore o Rocrail cambia la velocità della loco, la leva si sposta da sola.
- Se in Rocrail avete impostato un control code, apritela la prima volta come `regolatore.html?codice=XXXX`: il telefono lo ricorda.

## Regolatore per smartphone, seconda versione (regolatore2.html)

Stesse funzioni di `regolatore.html`, con un altro trasformatore: manopola a zero centrale.

- Copiate `regolatore2.html` e `regolatore2.webmanifest` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/regolatore2.html`. Per la demo: `regolatore2.html?demo=1`.
- **Manopola**: al centro (zero in alto) la loco è ferma. Ruotandola a destra va avanti, a sinistra indietro; più si gira, più va veloce, fino alla velocità massima della loco a fondo scala. Passando per lo zero cambia il senso di marcia. Un tocco al centro della manopola la riporta a zero.
- **Quadrati rossi in alto**: MARCIA si accende quando la loco si muove; LUCI si tocca per accendere e spegnere le luci.
- **F1–F4**: levette metalliche sul pannellino sotto il trasformatore.
- **Nome della loco**: targhetta a nastro nero sopra il trasformatore; tre tocchi per cambiare loco.
- Tutto schermo, arresto quando il telefono va in pausa e `?codice=` funzionano come in `regolatore.html`. Le due pagine ricordano la loco ciascuna per conto suo.

## Dirigente centrale (dco.html)

Per chi coordina la giornata, su un PC o un tablet grande. Copiate `dco.html` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/dco.html` (demo: `dco.html?demo=1`).

- **Quadro di tutta la linea** in stile banco a luci. In alto i pulsanti per ingrandire una stazione o tornare a tutta la linea (anche toccando il nome della stazione).
- **Itinerari**: toccate il binario di partenza e poi quello di arrivo, anche in un'altra stazione: il DCO compone da solo il percorso con gli itinerari di Rocrail necessari. Si possono avere più itinerari insieme:
  - con **Preparazione** disinserita ogni itinerario parte subito;
  - con **Preparazione** inserita gli itinerari si accumulano e partono tutti con **Forma tutti**, uno dopo l'altro;
  - ogni itinerario ha il suo numero (anche sul quadro, accanto al binario di partenza) e il suo stato: in preparazione, in formazione, formato, in uso da un treno, percorso, oppure il motivo per cui non si può formare (deviatoio fuori servizio, binario chiuso o occupato, deviatoi impegnati, conflitto con un altro itinerario della lista);
  - se due itinerari chiedono lo stesso deviatoio in posizioni diverse, il secondo non parte finché il primo non è stato usato o tolto;
  - l'elenco segnala se il percorso attraversa tratte senza consenso.
- **Deviatoi**: toccandoli si possono invertire o mettere fuori servizio.
- **Consensi e tratte**: stato di ogni consenso in tutte e due le direzioni, con Concedi, Rifiuta e Revoca; inserimento e disinserimento dei consensi; Chiudi/Riapri tratta (chiude i binari di confine tra due posti, vale anche per l'automatico di Rocrail). Il DCO libera un consenso all'arrivo del treno se il posto non l'ha già fatto (`liberaConsensi`).
- **Posti di movimento**: treni presenti, Vedi, Alt posto e Riapri.
- **Allarmi** con suoneria: treno disperso (binario prenotato da più di 90 s senza arrivo, `dispersoSec`), occupazione indebita (sensore occupato senza treno, o blocco segnalato da Rocrail), deviatoi fuori servizio, binari chiusi, tensione spenta.
- **Registro** con ora del plastico: passaggi tra posti, arrivi nei binari di stazione, consensi, comandi del DCO, allarmi.
- **Alt generale**: fungo rosso in alto, tenere premuto 2 s.

## Postazione bambini (bimbi.html)

Un tablet con pulsanti grandi e colorati: FERMA, VAI PIANO, VAI PIÙ FORTE, MARCIA AVANTI, MARCIA INDIETRO, SUONA IL FISCHIO, ACCENDI/SPEGNI LA LUCE. Copiate `bimbi.html` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/bimbi.html` (demo: `bimbi.html?demo=1`).

- **Impostazioni per gli adulti**: pressione lunga (3 s) sul trenino in alto a sinistra, PIN `1234` (si cambia in cima al file). Si sceglie la locomotiva, le due velocità in % della massima (piano 25%, forte 50%), la funzione del fischio (F2) e, se volete, i binari consentiti.
- Cambiando direzione mentre il treno va, il treno si ferma e dopo un attimo riparte nell'altro senso alla stessa andatura.
- Il fischio suona per un secondo e mezzo e si spegne da solo. I tocchi troppo ravvicinati vengono ignorati.
- **Sicurezza**: senza tocchi per un minuto e mezzo il treno si ferma; se entra in un binario non consentito si ferma; se lo schermo si spegne si ferma. La loco viene tolta dall'automatico di Rocrail.
- Consiglio: usate un tratto dedicato (per esempio un binario di stazione con la linea chiusa dal DCO) e il tablet in modalità kiosk.

## Allievo macchinista (allievo.html)

Lo stesso quadro di linea di `linea.html`, per il televisore, con, subito sotto l'intestazione, una fascia grande "ALLIEVO MACCHINISTA N° 39". Copiate `allievo.html` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/allievo.html` (demo: `allievo.html?demo=1`).

**Il numero arriva dall'eliminacode dell'associazione** (`https://www.fremo-er.it/eliminacode_2/`), lo stesso del display `display.php`:

- la pagina lo rilegge ogni 2 secondi da `api.php?azione=leggi` (sola lettura, non cambia nulla sul sito);
- quando il numero avanza scatta e fa biip, come il display dell'eliminacode. Chrome lascia suonare solo dopo il primo clic sulla pagina; in kiosk avviate Chrome con `--autoplay-policy=no-user-gesture-required`;
- in alto a destra la spia **Eliminacode**: verde se il sito risponde, rossa lampeggiante se non risponde da più di 10 secondi (resta l'ultimo numero letto);
- il televisore deve quindi avere accesso a internet, oltre che alla rete di Rocrail.

Senza internet si può tornare al numero cambiato a mano: in cima al file mettete `sorgente: ""`. Allora il numero si cambia dal televisore stesso, con una tastiera senza fili, il telecomando del box Android o un puntatore per presentazioni:

| Tasto | Effetto |
|---|---|
| Freccia destra o su, Pagina giù, spazio, `+`, Invio (tasto OK del telecomando) | Allievo successivo |
| Freccia sinistra o giù, Pagina su, `−`, Backspace | Allievo precedente |
| Cifre e poi Invio | Va a quel numero (Esc annulla) |
| Clic sulla fascia / clic destro | Successivo / precedente |

In questo modo il numero resta memorizzato sul televisore anche se si spegne; `allievo.html?n=1` riparte da 1.

Regolazioni in cima al file, oltre a quelle di `linea.html` (`tema`, `titolo`, `logo`, `ruota`…), nella sezione `allievo`: `sorgente`, `ogniSec`, `suono`, `titolo`, `sopra` ("Ora alla guida"), `sotto` (una riga piccola sotto il titolo) e `primo`. Il titolo in alto è "Un'altra ferrovia a San Lazzaro 2027".

### Proposta: tema "Futuro" (allievo-futuro.html)

Stesse funzioni di `allievo.html` (numero dall'eliminacode, quadro di linea dal vivo), con una grafica pensata per far colpo sui visitatori. Copiate `allievo-futuro.html` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/allievo-futuro.html` (demo: `demo/allievo-futuro-demo.html`, con doppio clic).

- Fondo blu notte con griglia luminosa in prospettiva che scorre e pulviscolo che sale; pannelli di vetro con bordi ciano e magenta e angolini da HUD.
- **Numero dell'allievo** al centro di un anello olografico che ruota. Quando avanza, le cifre girano a rullo, partono due onde luminose e lo schermo fa un lampo, oltre al biip.
- Scritta ALLIEVO MACCHINISTA con colori cangianti e una scia di luce che la attraversa ogni pochi secondi.
- Contatori dal vivo presi da Rocrail: treni in linea, itinerari attivi, stazioni, locomotive.
- **Linea in tempo reale**: binari blu, itinerari in ciano con la luce che scorre nel senso della linea, binari occupati in magenta che pulsano, nomi dei treni su targhette luminose, e una scansione radar che passa sul quadro.
- Niente vicino al bordo basso, che su alcuni monitor resta nascosto.

I caratteri (Orbitron e Rajdhani) arrivano da Google Fonts, quindi servono internet sul televisore, come per l'eliminacode. Senza internet la pagina funziona lo stesso, con un carattere di sistema.

### Plancia di cabina (allievo-plancia.html)

La terza versione della schermata allievo, progettata con la skill web-artifacts-builder (React, Tailwind, shadcn/ui) e compilata in un solo file. Copiate `allievo-plancia.html` in `C:\Rocrail\web` e aprite `http://<pc-rocrail>/allievo-plancia.html` (demo: `demo/allievo-plancia-demo.html`, con doppio clic).

- Stile display di cabina: fondo blu-grafite con reticolo tecnico, ambra di segnalazione, pannelli squadrati con l'angolo smussato, caratteri Barlow Condensed e JetBrains Mono.
- **Numero su un tabellone a palette**, come quelli delle stazioni: a ogni nuovo allievo le palette girano e scoprono il numero nuovo, il bordo lampeggia, una passata di luce attraversa il titolo e suona il biip.
- **Annuncio a tutto schermo** a ogni nuovo allievo, tutto a palette e con un gong da stazione: un'onda di palette ambra copre lo schermo, poi restano solo le cifre giganti. Dura `annuncioSec` secondi (10; 0 = nessun annuncio). Tre stili, scelti con `annuncioStile`:
  - `"pazzo"` (di base): **passaggio a livello** con croce di Sant'Andrea, luci rosse e campanella; **passa un treno** a tutta velocità con la tromba e lo schermo che trema; dietro resta un **muro di 640 palette** che si girano a onda e disegnano il numero; poi il **botto** (lampo, anelli d'urto, coriandoli a palette) e il numero pulsa mentre il muro scintilla. Suoni sintetizzati dalla pagina, nessun file;
  - `"colpo"`: ogni paletta cade **una volta sola**, pesante e con un rimbalzo, dal numero vecchio al nuovo; all'arrivo lo schermo trema, partono due onde d'urto ambra e due lampi, e le palette si accendono e pulsano;
  - `"giro"`: le cifre fanno tutto il giro 0–9 prima di fermarsi sul numero nuovo.
  Per provarli senza toccare il file: `allievo-plancia.html?annuncio=colpo` oppure `?annuncio=giro`.
- Titolo "ALLIEVO / MACCHINISTA" su due righe e la fila **In marcia** con i treni e la stazione dove si trovano.
- Linea in tempo reale con legenda: itinerari in ambra con la luce che scorre, binari occupati in rosso che pulsano.
- Numero dall'eliminacode di fremo-er.it, come `allievo.html` (spia "Eliminacode" in alto).
- Le regolazioni sono nel blocco `CONFIG_PAGINA` in cima al file e si cambiano con un editor di testo, senza ricompilare. Per ricompilare: `sorgenti/allievo-plancia/README.md`.
