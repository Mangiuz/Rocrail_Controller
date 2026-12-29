/* ======================================================================
   MOTORE della plancia ALLIEVO MACCHINISTA
   È lo stesso codice di web/linea.html e web/allievo.html (righe da CONFIG a
   stationBlocks4), copiato qui con poche modifiche, così il disegno della
   linea resta identico alle altre pagine:
     - la configurazione arriva da window.CONFIG_PAGINA (in cima alla pagina);
     - "render" non disegna più nel DOM: avvisa l'interfaccia React;
     - il quadro di linea si chiede con lineaSVG(larghezza, altezza).
   Se correggete il disegno in linea.html, ricopiate qui la parte cambiata.
   ====================================================================== */
/* eslint-disable */
// @ts-nocheck
let DIM = { w: 1200, h: 700 };
const CONFIG_BASE = {
  // fascia in basso con il numero dell'allievo
  allievo: {
    titolo: "ALLIEVO MACCHINISTA",
    sopra: "Ora alla guida",
    sotto: "",               // riga piccola sotto il titolo, per esempio "Chiedi il tuo turno al banco dell'associazione"
    primo: 1,                // numero da cui si parte la prima volta (solo senza sorgente)
    // da dove prendere il numero: l'eliminacode dell'associazione. "" = numero cambiato a mano dal televisore
    sorgente: "https://www.fremo-er.it/eliminacode_2/api.php?azione=leggi",
    ogniSec: 2,              // ogni quanti secondi rileggerlo
    suono: true,             // suono quando il numero avanza
    annuncioSec: 10,         // annuncio a tutto schermo per ogni nuovo allievo (0 = nessuno)
    annuncioStile: "pazzo"   // "pazzo", "colpo" oppure "giro"
  },
  titolo: "Un'altra ferrovia a San Lazzaro 2027",   // "" = "Linea <prima stazione> – <ultima stazione>"
  tema: "acc",             // "acc" = ACC moderno su fondo nero, "tavola" = tavola d'impianto a china
  logo: "logo.png",
  // cartiglio della tavola, in basso a destra (coppie etichetta/valore; la prima riga è il titolo)
  cartiglio: [["", "Schema d'impianto"], ["Linea", "Casalecchio – Vignola"], ["Scala", "H0 1:87"], ["Gestione", "Rocrail"]],      // immagine del logo, nella stessa cartella di questa pagina ("" = nessun logo)
  stazioni: [],          // [] = tutte, in ordine di livello. Es. ["Casalecchio","Crespellano","Bazzano"]
  righe: 0,              // 0 = sceglie da solo quante file usare per ingrandire al massimo
  // moduli girati in Rocview: se sul televisore un modulo appare al contrario, indicatelo qui. Es. { "Vignola": 180 }
  ruota: {},
  plChiuso: "turnout",
  targhe: {},
  // devono essere uguali a quelli di banco.html
  nomi: { "CAS":"Casalecchio", "BAZ":"Bazzano", "SAV":"Savignano", "MUF":"Muffa", "CRE":"Crespellano" },
  posti: { "Casalecchio":["Casalecchio"], "Crespellano":["Crespellano","Muffa"], "Bazzano":["Bazzano","Savignano","Bivio"], "Vignola":["Vignola"] },
  consensi: [["Casalecchio","Crespellano"], ["Crespellano","Bazzano"], ["Bazzano","Vignola"]],
  heartbeatSec: 10,
  staleSec: 30,
  confirmSec: 4,
  forceDemo: false
};
const CONFIG = Object.assign({}, CONFIG_BASE, (typeof window !== "undefined" && window.CONFIG_PAGINA) || {});
CONFIG.allievo = Object.assign({}, CONFIG_BASE.allievo, ((typeof window !== "undefined" && window.CONFIG_PAGINA) || {}).allievo || {});
const DEMO_PLAN_XML = `<plan title="FER Layout"><zlevellist><zlevel z="1" title="CAS" modviewx="1" modviewy="2" modviewcx="11" modviewcy="3" /><zlevel z="2" title="Crespellano" modviewx="18" modviewy="2" modviewcx="13" modviewcy="3" /><zlevel z="3" title="Muffa" modviewx="33" modviewy="2" modviewcx="7" modviewcy="2" /><zlevel z="4" title="BAZ" modviewx="41" modviewy="0" modviewcx="14" modviewcy="3" /><zlevel z="5" title="SAV" modviewx="60" modviewy="2" modviewcx="5" modviewcy="6" /><zlevel z="6" title="Bivio" modviewx="49" modviewy="7" modviewcx="11" modviewcy="7" /><zlevel z="7" title="Vignola" modviewx="40" modviewy="7" modviewcx="9" modviewcy="4" /><zlevel z="8" title="Consensi" modviewx="1" modviewy="16" modviewcx="7" modviewcy="2" /></zlevellist><tklist><tk id="CAS_tk1" type="buffer" x="0" y="2" z="1" ori="east" /><tk id="CAS_tk2" type="buffer" x="0" y="3" z="1" ori="east" /><tk id="CAS_tk4" type="straight" x="10" y="1" z="1" ori="west" blockid="CAS_est" sensorid="CAS_fb3" routeids="[CAS_bk1-]-[CAS_est+],[CAS_est+]-[CAS_bk1-],[CAS_est+]-[CAS_bk2-],[CAS_bk2-]-[CAS_est+],CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><tk id="CAS_tk5" type="connector" x="16" y="1" z="1" ori="west" sensorid="CAS_fb3" routeids="CAS_est-e,e-CAS_est" /><tk id="CAS_1ttk1" type="buffer" x="0" y="4" z="1" ori="east" sensorid="CAS_fb6" /><tk id="CAS_1tk2" type="buffer" x="0" y="5" z="1" ori="east" sensorid="CAS_fb5" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><tk id="CAS_1tk3" type="straight" x="1" y="2" z="1" ori="west" /><tk id="CAS_1tk4" type="straight" x="1" y="3" z="1" ori="east" /><tk id="CAS_1tk5" type="straight" x="3" y="2" z="1" ori="west" /><tk id="CAS_1tk6" type="straight" x="3" y="3" z="1" ori="east" /><tk id="CAS_1ttk10" type="straight" x="4" y="5" z="1" ori="east" sensorid="CAS_fb5" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><tk id="CAS_1ttk14" type="straight" x="6" y="5" z="1" ori="east" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><tk id="CAS_1ttk15" type="straight" x="5" y="3" z="1" ori="east" /><tk id="CAS_1ttk16" type="straight" x="7" y="3" z="1" ori="west" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><tk id="CAS_1tk17" type="straight" x="4" y="2" z="1" ori="west" /><tk id="CAS_1tk18" type="straight" x="5" y="2" z="1" ori="east" blockid="CAS_bk2" sensorid="CAS_fb2" routeids="[CAS_bk2-]-[CAS_est+],[CAS_est+]-[CAS_bk2-]" /><tk id="CAS_1tk21" type="buffer" x="5" y="1" z="1" ori="east" blockid="CAS_bk1" sensorid="CAS_fb1" routeids="[CAS_bk1-]-[CAS_est+],[CAS_est+]-[CAS_bk1-]" /><tk id="CAS_1tk23" type="curve" x="9" y="3" z="1" ori="south" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><tk id="CAS_1tk24" type="straight" x="8" y="3" z="1" ori="west" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><tk id="CAS_1tk25" type="straight" x="7" y="4" z="1" ori="west" /><tk id="CAS_1tk26" type="straight" x="8" y="5" z="1" ori="west" /><tk id="CAS_1tk28" type="straight" x="8" y="4" z="1" ori="west" /><tk id="CAS_1tk29" type="straight" x="10" y="4" z="1" ori="west" /><tk id="CAS_1tk30" type="straight" x="11" y="4" z="1" ori="west" /><tk id="CAS_1tk31" type="curve" x="7" y="6" z="1" ori="east" sensorid="CAS_fb4" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><tk id="CAS_1tk32" type="curve" x="9" y="5" z="1" ori="south" /><tk id="CAS_1tk34" type="buffer" x="11" y="6" z="1" ori="west" sensorid="CAS_fb4" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><tk id="CAS_1tk35" type="curve" x="14" y="4" z="1" ori="west" /><tk id="CAS_1tk36" type="straight" x="12" y="4" z="1" ori="west" /><tk id="CAS_1tk37" type="curve" x="13" y="5" z="1" ori="north" /><tk id="CAS_1tk38" type="curve" x="12" y="6" z="1" ori="north" /><tk id="CAS_1tk39" type="curve" x="12" y="8" z="1" ori="north" /><tk id="CAS_1tk40" type="straight" x="11" y="9" z="1" ori="north" /><tk id="CAS_1tk41" type="buffer" x="11" y="10" z="1" ori="south" /><tk id="CAS_1tk42" type="straight" x="13" y="4" z="1" ori="west" /><tk id="CAS_1tk43" type="curve" x="15" y="6" z="1" ori="west" /><tk id="CAS_1tk44" type="straight" x="14" y="7" z="1" ori="north" /><tk id="CAS_1tk45" type="curve" x="16" y="7" z="1" ori="west" /><tk id="CAS_1tk46" type="straight" x="16" y="8" z="1" ori="north" /><tk id="CAS_1tk47" type="straight" x="16" y="9" z="1" ori="north" /><tk id="CAS_1tk48" type="straight" x="15" y="8" z="1" ori="north" /><tk id="CAS_1tk50" type="straight" x="14" y="8" z="1" ori="north" /><tk id="CAS_1tk52" type="straight" x="13" y="9" z="1" ori="north" /><tk id="CAS_1tk54" type="straight" x="12" y="9" z="1" ori="north" /><tk id="CAS_1tk56" type="straight" x="12" y="10" z="1" ori="north" /><tk id="CAS_1tk59" type="straight" x="16" y="10" z="1" ori="north" /><tk id="CAS_1tk60" type="buffer" x="12" y="11" z="1" ori="south" /><tk id="CAS_1tk61" type="buffer" x="13" y="11" z="1" ori="south" /><tk id="CAS_1tk62" type="straight" x="13" y="10" z="1" ori="north" /><tk id="CAS_1tk63" type="buffer" x="14" y="9" z="1" ori="south" /><tk id="CAS_1tk64" type="buffer" x="15" y="9" z="1" ori="south" /><tk id="CAS_1tk65" type="buffer" x="16" y="11" z="1" ori="south" /><tk id="CAS_1tk66" type="straight" x="15" y="1" z="1" ori="west" sensorid="CAS_fb3" routeids="CAS_est-e,e-CAS_est" /><tk id="CAS_1tk53" type="straight" x="11" y="8" z="1" ori="north" /><tk id="CAS_tk2319230" type="curve" x="12" y="7" z="1" ori="south" /><tk id="CAS_tk32492309" type="curve" x="11" y="7" z="1" ori="north" /><tk id="CAS_TK329423" type="straight" x="13" y="7" z="1" ori="north" /><tk id="CRE_tk1" type="connector" x="0" y="1" z="2" ori="east" blockid="CRE_fb1" sensorid="CRE_fb1" routeids="CRE_OVEST-w,w-CRE_OVEST" /><tk id="CRE_tk2" type="connector" x="14" y="1" z="2" ori="west" sensorid="CRE_fb2" routeids="e-CRE_EST,CRE_EST-e" /><tk id="CRE_tk3" type="curve" x="9" y="2" z="2" ori="south" blockid="CRE_BIN2" routeids="[CRE_EST-]-[CRE_BIN2-],[CRE_BIN2-]-[CRE_EST-]" /><tk id="tk4" type="buffer" x="2" y="2" z="2" ori="east" /><tk id="CRE_tk532423" type="dir" x="5" y="2" z="2" ori="west" blockid="CRE_BIN2" sensorid="CRE_fb4" routeids="[CRE_OVEST-]-[CRE_BIN2+],[CRE_BIN2+]-[CRE_OVEST-]" /><tk id="CRE_tk6432432" type="dir" x="8" y="1" z="2" ori="east" blockid="CRE_BIN1" sensorid="CRE_fb3" routeids="[CRE_OVEST-]-[CRE_BIN2+],[CRE_BIN2+]-[CRE_OVEST-]" /><tk id="MUF_tk1" type="connector" x="0" y="1" z="3" ori="east" sensorid="MUF_fb1" routeids="MUF-o,o-MUF" /><tk id="MUF_tk2" type="connector" x="7" y="1" z="3" ori="west" sensorid="MUF_fb1" routeids="MUF-e,e-MUF" /><tk id="muf_tk4" type="straight" x="6" y="1" z="3" ori="west" sensorid="MUF_fb1" routeids="MUF-o,o-MUF" /><tk id="muf_tk5" type="straight" x="2" y="1" z="3" ori="west" sensorid="MUF_fb1" routeids="MUF-o,o-MUF" /><tk id="BAZ_tk1" type="connector" x="0" y="3" z="4" ori="east" routeids="BAZ_OVEST-o,o-BAZ_OVEST" /><tk id="BAZ_tk2" type="curve" x="5" y="4" z="4" ori="east" blockid="BAZ_BIN2" routeids="[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN2+]-[BAZ_OVEST-]" /><tk id="BAZ_tk3" type="curve" x="11" y="4" z="4" ori="south" blockid="BAZ_BIN2" routeids="[BAZ_EST+]-[BAZ_BIN2-],[BAZ_BIN2-]-[BAZ_EST+]" /><tk id="BAZ_tk4" type="connector" x="18" y="3" z="4" ori="west" routeids="BAZ_EST-e,e-BAZ_EST" /><tk id="BAZ_tk5" type="straight" x="14" y="3" z="4" ori="west" blockid="BAZ_EST" routeids="[BAZ_BIN1-]-[BAZ_EST+],[BAZ_EST+]-[BAZ_BIN1-],[BAZ_EST+]-[BAZ_BIN2-],[BAZ_BIN2-]-[BAZ_EST+]" /><tk id="baztk1" type="buffer" x="4" y="2" z="4" ori="east" /><tk id="baztk2" type="straight" x="5" y="2" z="4" ori="west" /><tk id="baztk3" type="straight" x="7" y="2" z="4" ori="west" /><tk id="tk4565346534" type="buffer" x="8" y="2" z="4" ori="west" /><tk id="tk5523452345234" type="curve" x="6" y="5" z="4" ori="east" /><tk id="tk6345624366" type="curve" x="10" y="6" z="4" ori="east" /><tk id="tk723453452453" type="straight" x="11" y="6" z="4" ori="west" /><tk id="tk83423423423423" type="buffer" x="12" y="6" z="4" ori="west" /><tk id="baz_tk9" type="curve" x="12" y="5" z="4" ori="south" /><tk id="baztk12" type="straight" x="12" y="4" z="4" ori="south" /><tk id="BAZtk12" type="buffer" x="11" y="2" z="4" ori="east" /><tk id="BAZ_TK32232" type="straight" x="12" y="2" z="4" ori="west" /><tk id="BZtk14" type="curve" x="14" y="2" z="4" ori="south" /><tk id="tk15" type="straight" x="15" y="1" z="4" ori="west" /><tk id="tk16" type="buffer" x="16" y="1" z="4" ori="west" /><tk id="tk17" type="buffer" x="12" y="1" z="4" ori="east" /><tk id="tk18523452345" type="straight" x="13" y="1" z="4" ori="west" /><tk id="BAZ_tk2050657071" type="dir" x="7" y="3" z="4" ori="east" blockid="BAZ_BIN1" sensorid="BAZ_fb2" routeids="[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN2+]-[BAZ_OVEST-]" /><tk id="BAZ_tk2050657072" type="dir" x="10" y="4" z="4" ori="west" blockid="BAZ_BIN2" sensorid="BAZ_fb3" routeids="[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN2+]-[BAZ_OVEST-]" /><tk id="BAZ_tk2050657073" type="straight" x="11" y="5" z="4" ori="west" /><tk id="SAV_tk1" type="connector" x="0" y="1" z="5" ori="east" routeids="SAV-o,o-SAV" /><tk id="SAV_tk2" type="curve" x="4" y="1" z="5" ori="west" routeids="SAV-o,o-SAV" /><tk id="SAV_tk3" type="straight" x="2" y="1" z="5" ori="west" routeids="SAV-o,o-SAV" /><tk id="SAV_tk4" type="connector" x="0" y="6" z="5" ori="east" routeids="SAV-e,e-SAV" /><tk id="SAV_" type="straight" x="1" y="1" z="5" ori="west" routeids="SAV-o,o-SAV" /><tk id="SAV_tk5" type="straight" x="3" y="1" z="5" ori="west" routeids="SAV-o,o-SAV" /><tk id="SAV_tk6" type="straight" x="4" y="3" z="5" ori="south" routeids="SAV-o,o-SAV" /><tk id="SAV_tk623423" type="straight" x="4" y="4" z="5" ori="north" /><tk id="SAV_tk623949230" type="straight" x="4" y="5" z="5" ori="north" /><tk id="BLB_tk1" type="connector" x="0" y="1" z="6" ori="east" /><tk id="BLB_tk2" type="connector" x="10" y="1" z="6" ori="west" /><tk id="BLB_tk3" type="connector" x="0" y="5" z="6" ori="east" /><tk id="BLB_tk11" type="straight" x="1" y="5" z="6" ori="west" /><tk id="BLB_tk12" type="straight" x="2" y="5" z="6" ori="west" /><tk id="BLB_tk13" type="straight" x="3" y="5" z="6" ori="west" /><tk id="BLB_tk14" type="straight" x="4" y="5" z="6" ori="west" /><tk id="VGN_tk1" type="connector" x="8" y="1" z="7" ori="west" /><tk id="tk2" type="curve" x="4" y="2" z="7" ori="south" routeids="[VGN_BIN1-]-[VGN_OVEST-],[VGN_OVEST-]-[VGN_BIN1-]" /><tk id="VGN_tk3" type="buffer" x="0" y="2" z="7" ori="east" blockid="VGN_BIN1" /><tk id="VGN_tk4" type="buffer" x="0" y="1" z="7" ori="east" blockid="VGN_BIN2" /></tklist><swlist><sw id="CAS_sw1" type="left" x="9" y="1" z="1" ori="west" state="turnout" dir="false" routeids="[CAS_bk1-]-[CAS_est+],[CAS_est+]-[CAS_bk1-],[CAS_est+]-[CAS_bk2-],[CAS_bk2-]-[CAS_est+],CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw4" type="right" x="2" y="2" z="1" ori="west" state="straight" dir="true" /><sw id="CAS_sw2" type="right" x="2" y="3" z="1" ori="east" state="straight" dir="true" /><sw id="CAS_sw3" type="right" x="4" y="3" z="1" ori="west" state="straight" dir="true" /><sw id="CAS_sw5" type="left" x="5" y="5" z="1" ori="east" state="straight" dir="false" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><sw id="CAS_sw6" type="left" x="6" y="3" z="1" ori="west" state="straight" dir="false" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw7" type="left" x="6" y="4" z="1" ori="east" state="straight" dir="false" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw8" type="left" x="5" y="4" z="1" ori="west" state="straight" dir="false" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw9" type="right" x="4" y="4" z="1" ori="east" state="straight" dir="true" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw10" type="right" x="9" y="2" z="1" ori="south" state="turnout" dir="true" routeids="[CAS_bk2-]-[CAS_est+],[CAS_est+]-[CAS_bk2-],CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><sw id="CAS_sw11" type="right" x="7" y="5" z="1" ori="west" state="straight" dir="true" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><sw id="CAS_sw12" type="left" x="9" y="4" z="1" ori="west" state="straight" dir="false" /><sw id="CAS_sw14" type="right" x="13" y="6" z="1" ori="south" state="straight" dir="true" /><sw id="CAS_sw15" type="right" x="13" y="8" z="1" ori="south" state="straight" dir="true" /><sw id="CAS_sw16" type="left" x="15" y="7" z="1" ori="north" state="turnout" dir="false" /><sw id="CAS_sw17" type="right" x="14" y="5" z="1" ori="south" state="straight" dir="true" /><sw id="CAS_sw18" type="left" x="14" y="6" z="1" ori="north" state="turnout" dir="false" /><sw id="CRE_sw1" type="right" x="4" y="1" z="2" ori="west" state="straight" dir="true" routeids="[CRE_OVEST-]-[CRE_BIN1+],[CRE_OVEST-]-[CRE_BIN2+],[CRE_BIN1+]-[CRE_OVEST-],[CRE_BIN2+]-[CRE_OVEST-]" /><sw id="CRE_sw2" type="right" x="4" y="2" z="2" ori="east" state="straight" dir="true" routeids="[CRE_OVEST-]-[CRE_BIN2+],[CRE_BIN2+]-[CRE_OVEST-]" /><sw id="CRE_sw3" type="left" x="9" y="1" z="2" ori="west" state="straight" dir="false" routeids="[CRE_BIN1-]-[CRE_EST-],[CRE_EST-]-[CRE_BIN1-],[CRE_EST-]-[CRE_BIN2-],[CRE_BIN2-]-[CRE_EST-]" /><sw id="CRE_PL1" type="accessory" x="10" y="1" z="2" ori="west" state="turnout" dir="false" blockid="CRE_EST" routeids="e-CRE_EST,CRE_EST-e" /><sw id="MUF_PL1" type="accessory" x="1" y="1" z="3" ori="west" state="straight" dir="false" /><sw id="BAZ_PL1" type="accessory" x="4" y="3" z="4" ori="west" state="turnout" dir="false" blockid="BAZ_OVEST" routeids="[BAZ_OVEST-]-[BAZ_BIN1+],[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN1+]-[BAZ_OVEST-],[BAZ_BIN2+]-[BAZ_OVEST-]" /><sw id="BAZ_sw1" type="right" x="5" y="3" z="4" ori="west" state="straight" dir="true" routeids="[BAZ_OVEST-]-[BAZ_BIN1+],[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN1+]-[BAZ_OVEST-],[BAZ_BIN2+]-[BAZ_OVEST-]" /><sw id="BAZ_sw2" type="left" x="11" y="3" z="4" ori="west" state="straight" dir="false" routeids="[BAZ_BIN1-]-[BAZ_EST+],[BAZ_EST+]-[BAZ_BIN1-],[BAZ_EST+]-[BAZ_BIN2-],[BAZ_BIN2-]-[BAZ_EST+]" /><sw id="BAZ_sw3" type="right" x="6" y="3" z="4" ori="east" state="straight" dir="true" /><sw id="BAZ_sw4" type="right" x="6" y="2" z="4" ori="west" state="straight" dir="true" /><sw id="BAZ_sw5" type="right" x="6" y="4" z="4" ori="west" state="straight" dir="true" /><sw id="BAZ_sw6" type="right" x="10" y="5" z="4" ori="west" state="straight" dir="true" /><sw id="BAZ_sw7" type="left" x="12" y="3" z="4" ori="west" state="straight" dir="false" /><sw id="BAZ_sw8" type="left" x="13" y="3" z="4" ori="east" state="straight" dir="false" /><sw id="BAZ_sw9" type="left" x="13" y="2" z="4" ori="west" state="straight" dir="false" /><sw id="BAZ_sw10" type="left" x="14" y="1" z="4" ori="west" state="straight" dir="false" /><sw id="BLB_sw1" type="left" x="5" y="1" z="6" ori="west" state="straight" dir="false" /><sw id="VGN_sw1" type="left" x="4" y="1" z="7" ori="west" state="turnout" dir="false" routeids="[VGN_BIN1-]-[VGN_OVEST-],[VGN_OVEST-]-[VGN_BIN2-],[VGN_OVEST-]-[VGN_BIN1-],[VGN_BIN2-]-[VGN_OVEST-]" /></swlist><sglist><sg id="CAS_sg1" x="11" y="1" z="1" ori="west" signal="main" type="semaphore" aspects="2" state="red" aspect="0" blockid="CAS_est" /><sg id="BLB_sg1" x="4" y="1" z="6" ori="east" signal="main" type="semaphore" aspects="3" state="red" aspect="0" /><sg id="BLB_sg2" x="6" y="1" z="6" ori="west" signal="main" type="semaphore" aspects="9" state="red" aspect="0" /><sg id="BLB_sg3" x="5" y="2" z="6" ori="south" signal="main" type="semaphore" aspects="3" state="green" aspect="0" /></sglist><bklist><bk id="CAS_bk1" x="7" y="1" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CAS_bk2" x="7" y="2" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CAS_est" x="12" y="1" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CAS_TRONCOMERCI" x="9" y="6" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CAS_bk5" x="1" y="5" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CAS_bk4" x="1" y="4" z="1" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CRE_OVEST" x="2" y="1" z="2" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CRE_EST" x="11" y="1" z="2" ori="east" smallsymbol="true" len="0" state="open" /><bk id="CRE_BIN1" x="6" y="1" z="2" ori="west" smallsymbol="true" len="0" state="open" /><bk id="CRE_BIN2" x="6" y="2" z="2" ori="west" smallsymbol="true" len="0" state="open" /><bk id="MUF_BIN1" x="3" y="1" z="3" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BAZ_OVEST" x="2" y="3" z="4" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BAZ_BIN1" x="8" y="3" z="4" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BAZ_BIN2" x="8" y="4" z="4" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BAZ_EST" x="15" y="3" z="4" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BAZ_BIN3" x="8" y="5" z="4" ori="west" smallsymbol="true" len="0" state="open" /><bk id="SAV_BIN1" x="2" y="6" z="5" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BLB_OVEST" x="2" y="1" z="6" ori="east" smallsymbol="true" len="0" state="open" /><bk id="BLB_EST" x="7" y="1" z="6" ori="west" smallsymbol="true" len="0" state="open" /><bk id="BLB_SUD" x="5" y="3" z="6" ori="south" smallsymbol="true" len="0" state="open" /><bk id="VGN_OVEST" x="6" y="1" z="7" ori="east" smallsymbol="true" len="0" state="open" /><bk id="VGN_BIN1" x="1" y="2" z="7" ori="west" smallsymbol="true" len="0" state="open" /><bk id="VGN_BIN2" x="1" y="1" z="7" ori="west" smallsymbol="true" len="0" state="open" /></bklist><fblist><fb id="CAS_fb1" x="6" y="1" z="1" ori="west" curve="false" blockid="CAS_bk1" /><fb id="CAS_fb2" x="6" y="2" z="1" ori="east" curve="false" blockid="CAS_bk2" routeids="[CAS_bk2-]-[CAS_est+],[CAS_est+]-[CAS_bk2-]" /><fb id="CAS_fb3" x="14" y="1" z="1" ori="west" curve="false" blockid="CAS_est" routeids="CAS_est-e,e-CAS_est" /><fb id="CAS_fb4" x="8" y="6" z="1" ori="west" curve="false" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><fb id="CAS_fb5" x="3" y="5" z="1" ori="west" curve="false" routeids="CAS_TRONCO-CAS_bk5,CAS_bk5-CAS_TRONCO" /><fb id="CAS_fb6" x="3" y="4" z="1" ori="west" curve="false" routeids="CAS_bk4-CAS_est,CAS_est-CAS_bk4" /><fb id="CRE_fb1" x="1" y="1" z="2" ori="west" curve="false" blockid="CRE_OVEST" routeids="CRE_OVEST-w,w-CRE_OVEST" /><fb id="CRE_fb2" x="13" y="1" z="2" ori="west" curve="false" blockid="CRE_EST" routeids="e-CRE_EST,CRE_EST-e" /><fb id="CRE_fb3" x="5" y="1" z="2" ori="west" curve="false" blockid="CRE_BIN1" routeids="[CRE_OVEST-]-[CRE_BIN1+],[CRE_BIN1+]-[CRE_OVEST-]" /><fb id="CRE_fb4" x="8" y="2" z="2" ori="east" curve="false" blockid="CRE_BIN2" routeids="[CRE_EST-]-[CRE_BIN2-],[CRE_BIN2-]-[CRE_EST-]" /><fb id="CRE_fb5" x="3" y="2" z="2" ori="east" curve="false" /><fb id="MUF_fb1" x="5" y="1" z="3" ori="west" curve="false" routeids="MUF-o,o-MUF" /><fb id="BAZ_fb1" x="1" y="3" z="4" ori="west" curve="false" blockid="BAZ_OVEST" routeids="BAZ_OVEST-o,o-BAZ_OVEST" /><fb id="BAZ_fb2" x="10" y="3" z="4" ori="west" curve="false" blockid="BAZ_BIN1" routeids="[BAZ_OVEST-]-[BAZ_BIN1+],[BAZ_BIN1+]-[BAZ_OVEST-]" /><fb id="BAZ_fb3" x="7" y="4" z="4" ori="east" curve="false" blockid="BAZ_BIN2" routeids="[BAZ_OVEST-]-[BAZ_BIN2+],[BAZ_BIN2+]-[BAZ_OVEST-]" /><fb id="BAZ_fb4" x="17" y="3" z="4" ori="west" curve="false" blockid="BAZ_EST" routeids="BAZ_EST-e,e-BAZ_EST" /><fb id="fb1" x="7" y="5" z="4" ori="west" curve="false" /><fb id="SAV_fb1" x="4" y="2" z="5" ori="north" curve="false" routeids="SAV-o,o-SAV" /><fb id="SAV_fb2" x="4" y="6" z="5" ori="south" curve="true" routeids="SAV-o,o-SAV" /><fb id="SAV_fb3" x="1" y="6" z="5" ori="west" curve="false" routeids="SAV-e,e-SAV" /><fb id="BLB_fb1" x="1" y="1" z="6" ori="west" curve="false" /><fb id="BLB_fb2" x="9" y="1" z="6" ori="west" curve="false" /><fb id="BLB_fb3" x="5" y="5" z="6" ori="south" curve="true" /><fb id="VGN_fb1" x="5" y="1" z="7" ori="east" curve="false" routeids="[VGN_BIN1-]-[VGN_OVEST-],[VGN_OVEST-]-[VGN_BIN2-],[VGN_OVEST-]-[VGN_BIN1-],[VGN_BIN2-]-[VGN_OVEST-]" /><fb id="VGN_fb2" x="3" y="2" z="7" ori="east" curve="false" routeids="[VGN_BIN1-]-[VGN_OVEST-],[VGN_OVEST-]-[VGN_BIN1-]" /><fb id="VGN_fb3" x="3" y="1" z="7" ori="west" curve="false" routeids="[VGN_OVEST-]-[VGN_BIN2-],[VGN_BIN2-]-[VGN_OVEST-]" /></fblist><colist><co id="CAS_coponte" x="14" y="10" z="1" state="off" /><co id="CRE_co1" x="9" y="0" z="2" state="off" /><co id="CRE_co2" x="11" y="0" z="2" state="off" /><co id="MUF_co1" x="2" y="0" z="3" state="off" /><co id="MUF_co2" x="5" y="0" z="3" state="off" /><co id="BAZ_co1" x="0" y="1" z="4" state="off" /><co id="BAZ_co2" x="1" y="1" z="4" state="off" /><co id="BAZ_co3" x="14" y="6" z="4" state="off" /><co id="BAZ_co4" x="14" y="5" z="4" state="off" /><co id="VGN_CO1" x="8" y="0" z="7" state="off" ori="east" /><co id="CONS_ATTIVO" x="0" y="0" z="8" desc="Consensi di linea inseriti" state="on" /><co id="CONS_CASALECCHIO_CRESPELLANO_RIC" x="1" y="0" z="8" desc="Casalecchio chiede consenso a Crespellano" state="off" /><co id="CONS_CASALECCHIO_CRESPELLANO_OK" x="2" y="0" z="8" desc="Crespellano concede consenso a Casalecchio" state="off" /><co id="CONS_CRESPELLANO_CASALECCHIO_RIC" x="3" y="0" z="8" desc="Crespellano chiede consenso a Casalecchio" state="off" /><co id="CONS_CRESPELLANO_CASALECCHIO_OK" x="4" y="0" z="8" desc="Casalecchio concede consenso a Crespellano" state="off" /><co id="CONS_CRESPELLANO_BAZZANO_RIC" x="5" y="0" z="8" desc="Crespellano chiede consenso a Bazzano" state="off" /><co id="CONS_CRESPELLANO_BAZZANO_OK" x="6" y="0" z="8" desc="Bazzano concede consenso a Crespellano" state="off" /><co id="CONS_BAZZANO_CRESPELLANO_RIC" x="0" y="1" z="8" desc="Bazzano chiede consenso a Crespellano" state="off" /><co id="CONS_BAZZANO_CRESPELLANO_OK" x="1" y="1" z="8" desc="Crespellano concede consenso a Bazzano" state="off" /><co id="CONS_BAZZANO_VIGNOLA_RIC" x="2" y="1" z="8" desc="Bazzano chiede consenso a Vignola" state="off" /><co id="CONS_BAZZANO_VIGNOLA_OK" x="3" y="1" z="8" desc="Vignola concede consenso a Bazzano" state="off" /><co id="CONS_VIGNOLA_BAZZANO_RIC" x="4" y="1" z="8" desc="Vignola chiede consenso a Bazzano" state="off" /><co id="CONS_VIGNOLA_BAZZANO_OK" x="5" y="1" z="8" desc="Bazzano concede consenso a Vignola" state="off" /></colist><txlist><tx id="CAS_tx1" x="7" y="0" z="1" text="Casalecchio" ori="west" /><tx id="CAS_tx2" x="15" y="0" z="1" text="EST" ori="west" /><tx id="CAS_tx3" x="0" y="0" z="1" text="OVEST" ori="west" /><tx id="CAS_Text324" x="14" y="12" z="1" text="Deposito" ori="west" /><tx id="CAS_ponte" x="14" y="11" z="1" text="Ponte" ori="west" /><tx id="CRE_tx1" x="0" y="0" z="2" text="OVEST" ori="west" /><tx id="CRE_tx2" x="14" y="0" z="2" text="EST" ori="west" /><tx id="CRE_tx3" x="5" y="0" z="2" text="Crespellano" ori="west" /><tx id="MUF_tx1" x="0" y="0" z="3" text="OVEST" ori="west" /><tx id="MUF_tx2" x="7" y="0" z="3" text="EST" ori="west" /><tx id="MUF_tx3" x="3" y="0" z="3" text="Muffa" ori="west" /><tx id="BAZ_tx1" x="0" y="0" z="4" text="OVEST" ori="west" /><tx id="BAZ_tx2" x="15" y="0" z="4" text="EST" ori="west" /><tx id="BAZ_tx3" x="8" y="0" z="4" text="Bazzano" ori="west" /><tx id="BAZ_tx132432" x="15" y="6" z="4" text="Modo Manovra" ori="west" /><tx id="BAZ_tx123143232" x="15" y="5" z="4" text="Reset Deviatoi" ori="west" /><tx id="BAZ_TK3242332" x="14" y="4" z="4" text="OPERATIVI" ori="west" /><tx id="SAV_tx1" x="0" y="7" z="5" text="EST" ori="west" /><tx id="SAV_tx2" x="0" y="0" z="5" text="OVEST" ori="west" /><tx id="SAV_tx3" x="0" y="3" z="5" text="Savignano   Comune" ori="west" /><tx id="BLB_tx1" x="0" y="0" z="6" text="OVEST" ori="west" /><tx id="BLB_tx2" x="10" y="0" z="6" text="EST" ori="west" /><tx id="BLB_tx3" x="10" y="5" z="6" text="SUD" ori="west" /><tx id="BLB_tx4" x="4" y="0" z="6" text="BIVIO LE BASSE" ori="west" /><tx id="VGN_tx1" x="8" y="3" z="7" text="Ovest" ori="east" /><tx id="VGN_tx2" x="0" y="3" z="7" text="Est" ori="east" /><tx id="VGN_tx3" x="5" y="3" z="7" text="Vignola" ori="east" /><tx id="VGN_TX02312" x="7" y="0" z="7" text="DCC Linea Manovra" ori="east" /></txlist><stlist><st id="[CAS_bk1-]-[CAS_est+]" bka="CAS_bk1" bkb="CAS_est" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="CAS_sw1" cmd="straight" /></st><st id="[CAS_est+]-[CAS_bk1-]" bka="CAS_est" bkb="CAS_bk1" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="CAS_sw1" cmd="straight" /><swcmd id="CAS_sg1" cmd="green" /></st><st id="[CAS_est+]-[CAS_bk2-]" bka="CAS_est" bkb="CAS_bk2" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="CAS_sw1" cmd="turnout" /><swcmd id="CAS_sg1" cmd="red" /><swcmd id="CAS_sw10" cmd="turnout" /></st><st id="[CAS_bk2-]-[CAS_est+]" bka="CAS_bk2" bkb="CAS_est" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="CAS_sw1" cmd="turnout" /><swcmd id="CAS_sw10" cmd="turnout" /></st><st id="CAS_bk5-CAS_TRONCO" bka="CAS_bk5" bkb="CAS_TRONCOMERCI" bkaside="false" bkbside="true"><swcmd id="CAS_sw5" cmd="straight" /><swcmd id="CAS_sw11" cmd="turnout" /></st><st id="CAS_TRONCO-CAS_bk5" bka="CAS_TRONCOMERCI" bkb="CAS_bk5" bkaside="false" bkbside="true"><swcmd id="CAS_sw5" cmd="straight" /><swcmd id="CAS_sw11" cmd="turnout" /></st><st id="CAS_bk4-CAS_est" bka="CAS_bk4" bkb="CAS_est" bkaside="false" bkbside="true"><swcmd id="CAS_sw8" cmd="straight" /><swcmd id="CAS_sw9" cmd="straight" /><swcmd id="CAS_sw6" cmd="turnout" /><swcmd id="CAS_sw7" cmd="turnout" /><swcmd id="CAS_sw1" cmd="turnout" /><swcmd id="CAS_sw10" cmd="straight" /></st><st id="CAS_est-CAS_bk4" bka="CAS_est" bkb="CAS_bk4" bkaside="false" bkbside="true"><swcmd id="CAS_sw8" cmd="straight" /><swcmd id="CAS_sw9" cmd="straight" /><swcmd id="CAS_sw6" cmd="turnout" /><swcmd id="CAS_sw7" cmd="turnout" /><swcmd id="CAS_sw1" cmd="turnout" /><swcmd id="CAS_sw10" cmd="straight" /></st><st id="[CRE_OVEST-]-[CRE_BIN1+]" bka="CRE_OVEST" bkb="CRE_BIN1" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="CRE_sw1" cmd="straight" /></st><st id="[CRE_OVEST-]-[CRE_BIN2+]" bka="CRE_OVEST" bkb="CRE_BIN2" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="CRE_sw1" cmd="turnout" /><swcmd id="CRE_sw2" cmd="turnout" /></st><st id="[CRE_BIN1+]-[CRE_OVEST-]" bka="CRE_BIN1" bkb="CRE_OVEST" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw1" cmd="straight" /></st><st id="[CRE_BIN1-]-[CRE_EST-]" bka="CRE_BIN1" bkb="CRE_EST" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw3" cmd="straight" /><swcmd id="CRE_PL1" cmd="straight" /><swcmd id="MUF_PL1" cmd="straight" /></st><st id="[CRE_EST-]-[CRE_BIN1-]" bka="CRE_EST" bkb="CRE_BIN1" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw3" cmd="straight" /><swcmd id="CRE_PL1" cmd="turnout" /></st><st id="[CRE_EST-]-[CRE_BIN2-]" bka="CRE_EST" bkb="CRE_BIN2" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw3" cmd="turnout" /><swcmd id="CRE_PL1" cmd="turnout" /></st><st id="[CRE_BIN2+]-[CRE_OVEST-]" bka="CRE_BIN2" bkb="CRE_OVEST" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw2" cmd="turnout" /><swcmd id="CRE_sw1" cmd="turnout" /></st><st id="[CRE_BIN2-]-[CRE_EST-]" bka="CRE_BIN2" bkb="CRE_EST" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="CRE_sw3" cmd="turnout" /><swcmd id="CRE_PL1" cmd="straight" /><swcmd id="MUF_PL1" cmd="straight" /></st><st id="[BAZ_OVEST-]-[BAZ_BIN1+]" bka="BAZ_OVEST" bkb="BAZ_BIN1" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="BAZ_sw1" cmd="straight" /><swcmd id="BAZ_PL1" cmd="straight" /></st><st id="[BAZ_OVEST-]-[BAZ_BIN2+]" bka="BAZ_OVEST" bkb="BAZ_BIN2" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="BAZ_sw1" cmd="turnout" /><swcmd id="BAZ_PL1" cmd="turnout" /></st><st id="[BAZ_BIN1+]-[BAZ_OVEST-]" bka="BAZ_BIN1" bkb="BAZ_OVEST" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="BAZ_sw1" cmd="straight" /><swcmd id="BAZ_PL1" cmd="straight" /><swcmd id="BAZ_PL1" cmd="turnout" /></st><st id="[BAZ_BIN1-]-[BAZ_EST+]" bka="BAZ_BIN1" bkb="BAZ_EST" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="BAZ_sw2" cmd="straight" /></st><st id="[BAZ_EST+]-[BAZ_BIN1-]" bka="BAZ_EST" bkb="BAZ_BIN1" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="BAZ_sw2" cmd="straight" /></st><st id="[BAZ_EST+]-[BAZ_BIN2-]" bka="BAZ_EST" bkb="BAZ_BIN2" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="BAZ_sw2" cmd="turnout" /></st><st id="[BAZ_BIN2+]-[BAZ_OVEST-]" bka="BAZ_BIN2" bkb="BAZ_OVEST" bkaside="true" bkbside="false" desc="Generated by the router"><swcmd id="BAZ_sw1" cmd="turnout" /><swcmd id="BAZ_PL1" cmd="straight" /><swcmd id="BAZ_PL1" cmd="turnout" /></st><st id="[BAZ_BIN2-]-[BAZ_EST+]" bka="BAZ_BIN2" bkb="BAZ_EST" bkaside="false" bkbside="true" desc="Generated by the router"><swcmd id="BAZ_sw2" cmd="turnout" /></st><st id="BAZ_RESETSW" bkaside="false" bkbside="true"><swcmd id="BAZ_PL1" cmd="turnout" /><swcmd id="BAZ_sw1" cmd="straight" /><swcmd id="BAZ_sw10" cmd="straight" /><swcmd id="BAZ_sw2" cmd="straight" /><swcmd id="BAZ_sw3" cmd="straight" /><swcmd id="BAZ_sw4" cmd="straight" /><swcmd id="BAZ_sw5" cmd="straight" /><swcmd id="BAZ_sw6" cmd="straight" /><swcmd id="BAZ_sw7" cmd="straight" /><swcmd id="BAZ_sw8" cmd="straight" /><swcmd id="BAZ_sw9" cmd="straight" /><swcmd id="BLB_sw1" cmd="straight" /><swcmd id="CAS_sw1" cmd="straight" /><swcmd id="CRE_PL1" cmd="turnout" /><swcmd id="CRE_sw1" cmd="straight" /><swcmd id="CRE_sw2" cmd="straight" /><swcmd id="CRE_sw3" cmd="straight" /><swcmd id="MUF_PL1" cmd="turnout" /></st><st id="[VGN_BIN1-]-[VGN_OVEST-]" bka="VGN_BIN1" bkb="VGN_OVEST" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="VGN_sw1" cmd="turnout" /></st><st id="[VGN_OVEST-]-[VGN_BIN2-]" bka="VGN_OVEST" bkb="VGN_BIN2" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="VGN_sw1" cmd="straight" /></st><st id="[VGN_OVEST-]-[VGN_BIN1-]" bka="VGN_OVEST" bkb="VGN_BIN1" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="VGN_sw1" cmd="turnout" /></st><st id="[VGN_BIN2-]-[VGN_OVEST-]" bka="VGN_BIN2" bkb="VGN_OVEST" bkaside="false" bkbside="false" desc="Generated by the router"><swcmd id="VGN_sw1" cmd="straight" /></st><st id="CAS_est-CRE_OVEST" bka="CAS_est" bkb="CRE_OVEST" /><st id="CRE_OVEST-CAS_est" bka="CRE_OVEST" bkb="CAS_est" /><st id="CRE_EST-MUF_BIN1" bka="CRE_EST" bkb="MUF_BIN1" /><st id="MUF_BIN1-CRE_EST" bka="MUF_BIN1" bkb="CRE_EST" /><st id="MUF_BIN1-BAZ_OVEST" bka="MUF_BIN1" bkb="BAZ_OVEST" /><st id="BAZ_OVEST-MUF_BIN1" bka="BAZ_OVEST" bkb="MUF_BIN1" /><st id="BAZest-SAV" bka="BAZ_EST" bkb="SAV_BIN1" bkaside="false" bkbside="false" /><st id="SAV_BAZest" bka="SAV_BIN1" bkb="BAZ_EST" bkaside="false" bkbside="false" /><st id="BLBOvest_VGNovest" bka="BLB_OVEST" bkb="VGN_OVEST" bkaside="false" bkbside="true"><swcmd id="BLB_sw1" cmd="straight" /><swcmd id="BLB_sg1" cmd="red" /><swcmd id="BLB_sg2" cmd="aspect" /><swcmd id="BLB_sg3" cmd="red" /></st><st id="VGNovest_BLBOvest" bka="VGN_OVEST" bkb="BLB_OVEST" bkaside="true" bkbside="false"><swcmd id="BLB_sw1" cmd="straight" /><swcmd id="BLB_sg1" cmd="red" /><swcmd id="BLB_sg2" cmd="red" /><swcmd id="BLB_sg3" cmd="green" /></st><st id="BLBovest-SAV" bka="BLB_OVEST" bkb="SAV_BIN1" bkaside="true" bkbside="true"><swcmd id="BLB_sw1" cmd="straight" /></st><st id="SAV-BLBovest" bka="SAV_BIN1" bkb="BLB_OVEST" bkaside="true" bkbside="true"><swcmd id="BLB_sw1" cmd="straight" /></st><st id="BLBSUD_SAV" bka="BLB_SUD" bkb="SAV_BIN1" bkaside="true" bkbside="true"><swcmd id="BLB_sw1" cmd="turnout" /></st><st id="SAV-BLBSUD" bka="SAV_BIN1" bkb="BLB_SUD" bkaside="true" bkbside="true"><swcmd id="BLB_sw1" cmd="turnout" /></st></stlist><lclist><lc id="FLIRT" len="0" addr="4" V_max="100" blockid="" /><lc id="TAURUS" len="0" addr="3" V_max="100" blockid="" /><lc id="L901" len="0" addr="94" V_max="100" blockid="" /><lc id="145" len="0" addr="88" V_max="100" blockid="" /><lc id="E645 004" len="0" addr="33" V_max="100" blockid="" /><lc id="ALn668 FER" len="0" addr="38" V_max="100" blockid="" /><lc id="ALn668 Padane" len="0" addr="37" V_max="100" blockid="" /><lc id="ALn668 Militare" len="0" addr="7" V_max="100" blockid="" /><lc id="ALn668 FSF" len="0" addr="21" V_max="100" blockid="" /><lc id="ALn 668 DON" len="0" addr="25" V_max="100" blockid="" /><lc id="L903" len="0" addr="93" V_max="100" blockid="" /><lc id="ALn668 FSF GIALLE" len="0" addr="20" V_max="100" blockid="" /><lc id="22_copy" shortid="22" len="0" addr="21" V_max="100" blockid="" /></lclist><locationlist><location id="Casalecchio" blocks="CAS_bk1,CAS_bk2" /><location id="Crespellano" blocks="CRE_BIN1,CRE_BIN2" /><location id="Muffa" blocks="MUF_BIN1" /><location id="Bazzano" blocks="BAZ_BIN1,BAZ_BIN2" /><location id="Savignano" blocks="SAV_BIN1" /><location id="Vignola" blocks="VGN_BIN1,VGN_BIN2" /></locationlist><sclist><sc id="CAS_MANOVRA"><scentry block="CAS_TRONCOMERCI" hour="0" minute="0" /><scentry block="CAS_bk5" hour="0" minute="0" /><scentry block="CAS_TRONCOMERCI" hour="0" minute="0" /></sc></sclist></plan>`;

/* ---------------- utilità ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d){ try{ const v = localStorage.getItem("banco."+k); return v === null ? d : v; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("banco."+k, v); }catch(e){} }
};
function setHTML(el, html){ if(el && el._h !== html){ el.innerHTML = html; el._h = html; } }
const toast = say;
const params = new URLSearchParams(location.search);

/* ---------------- modello del piano ---------------- */
const TAGS = ["zlevel","tk","sw","sg","bk","fb","co","tx","st","lc","location","sc"];
let P = null;
function parsePlan(xmlText){
  const doc = new DOMParser().parseFromString(xmlText, "text/xml");
  if(doc.getElementsByTagName("parsererror").length) throw new Error("plan.xml non leggibile");
  const M = { zlevel:[] }; TAGS.forEach(t => { if(t !== "zlevel") M[t] = {}; });
  const attrs = el => { const o = {}; for(const a of el.attributes) o[a.name] = a.value; return o; };
  for(const t of TAGS){
    for(const el of doc.getElementsByTagName(t)){
      const o = attrs(el);
      if(t === "zlevel"){ M.zlevel.push(o); continue; }
      if(!o.id) continue;
      if(t === "st") o.cmds = [...el.getElementsByTagName("swcmd")].map(attrs);
      M[t][o.id] = o;
    }
  }
  M.zlevel.sort((a,b) => (+a.z||0) - (+b.z||0));
  return M;
}
const Z = o => String(o.z ?? "0");
const zOf = id => P.bk[id] ? Z(P.bk[id]) : null;
const zRaw = z => (P.zlevel.find(l => String(l.z ?? "0") === String(z)) || {}).title || ("Livello " + z);
const zTitle = z => (CONFIG.nomi || {})[zRaw(z)] || zRaw(z);
const norm = s => String(s || "").trim().toLowerCase();
function zByName(n){ const l = P.zlevel.find(l => norm(l.title) === norm(n) || norm((CONFIG.nomi||{})[l.title]) === norm(n)); return l ? String(l.z ?? "0") : null; }
const hasTrack = z => Object.values(P.bk).some(b => Z(b) === z) || Object.values(P.tk).some(t => Z(t) === z);

/* ---------------- nomi leggibili ---------------- */
function tidy(id){ return String(id).replace(/^[A-Za-z0-9]+_(?=.)/, ""); }
function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
function bkName(id){
  const b = P.bk[id]; if(b && b.desc) return b.desc;
  let s = tidy(id), m;
  if((m = s.match(/^(?:bin|bk|binario)\s*_?(\d+)$/i))) return "Bin. " + m[1];
  if(/^[A-Za-z_]+$/.test(s)) return cap(s.replace(/_/g," "));
  return s;
}
const isPL = s => s && s.type === "accessory";
function swName(id){
  const s = P.sw[id]; if(s && s.desc) return s.desc;
  const m = tidy(id).match(/(\d+)$/);
  if(isPL(s)) return "PL" + (m ? " " + m[1] : "");
  return m ? "Dev. " + m[1] : tidy(id);
}
function sgName(id){ const s = P.sg[id]; if(s && s.desc) return s.desc; const m = tidy(id).match(/(\d+)$/); return m ? "Segnale " + m[1] : tidy(id); }
function lcName(id){ const l = P.lc[id]; return l && l.shortid ? l.shortid : id; }
function coName(co){
  if(co.desc) return co.desc;
  for(const [dx,dy] of [[1,0],[0,1],[0,-1],[-1,0]]){
    const t = Object.values(P.tx).find(t => Z(t) === Z(co) && +t.x === +co.x + dx && +t.y === +co.y + dy);
    if(t && t.text) return t.text;
  }
  return "Uscita " + tidy(co.id);
}

/* ---------------- stato ---------------- */
const S = { z:null, zs:[], post:null, off:{}, lastBlk:{}, role:"capostazione", link:"connecting", lastMsg:0, power:null, clock:null,
  lastRoute:null, pending:new Map(), since:{}, demo:false, nx:null };
const cs = () => S.role === "capostazione";
const inPost = z => S.zs.includes(String(z));
function stationBlocks(){ return Object.values(P.bk).filter(b => inPost(Z(b))).map(b => b.id); }
const selName = () => S.post || zTitle(S.z);
/* ---- posti e selezione ---- */
function postOfZ(z){
  const t = zTitle(z);
  for(const [p, list] of Object.entries(CONFIG.posti || {})) if(list.some(n => norm(n) === norm(t) || norm(n) === norm(zRaw(z)))) return p;
  return t;
}
const postOfBlock = bk => P.bk[bk] ? postOfZ(zOf(bk)) : null;
function select(sel){
  // sel = "posto:Nome" oppure "z:3"
  let zs = [], post = null;
  if(sel && sel.startsWith("posto:")){ post = sel.slice(6); zs = (CONFIG.posti[post] || []).map(zByName).filter(Boolean); }
  else if(sel && sel.startsWith("z:")){ const z = sel.slice(2); if(P.zlevel.some(l => String(l.z ?? "0") === z)) zs = [z]; }
  if(!zs.length) return false;
  S.zs = zs; S.z = zs[0]; S.post = post; S.nx = null; store.set("sel", sel);
  computeOffsets(); return true;
}
function computeOffsets(){
  // più stazioni sullo stesso tablet: si dispongono come nella vista moduli di Rocview, oppure una sotto l'altra
  S.off = {};
  if(S.zs.length < 2){ S.zs.forEach(z => S.off[z] = {x:0, y:0}); return; }
  const modular = S.zs.every(z => { const l = P.zlevel.find(l => String(l.z ?? "0") === z); return l && l.modviewx !== undefined && l.modviewx !== ""; });
  let yAcc = 0;
  for(const z of S.zs){
    const l = P.zlevel.find(l => String(l.z ?? "0") === z);
    if(modular){ S.off[z] = {x: +l.modviewx || 0, y: +l.modviewy || 0}; continue; }
    const ys = Object.values(P.bk).concat(Object.values(P.tk)).filter(o => Z(o) === z).map(o => +o.y);
    const y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
    S.off[z] = {x: 0, y: yAcc - y0}; yAcc += (y1 - y0) + 2;
  }
}
function shift(it){ const o = S.off[Z(it)] || {x:0, y:0}; return Object.assign(Object.create(it), {x: +it.x + o.x, y: +it.y + o.y}); }

/* ---- consensi di linea (stato condiviso tramite uscite virtuali di Rocrail) ---- */
const slug = s => String(s).normalize("NFD").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
const coCons = (a, b, kind) => `CONS_${slug(a)}_${slug(b)}_${kind}`;
const CO_ATTIVO = "CONS_ATTIVO";
const coIsOn = id => { const c = P.co[id]; return !!c && (c.state === "on" || c.state === "true"); };
function consPairs(){ return (CONFIG.consensi || []).filter(p => p.length === 2); }
function consMissing(){
  const ids = [CO_ATTIVO]; for(const [a,b] of consPairs()) for(const [x,y] of [[a,b],[b,a]]) ids.push(coCons(x,y,"RIC"), coCons(x,y,"OK"));
  return ids.filter(id => !P.co[id]);
}
const consActive = () => !!P.co[CO_ATTIVO] && coIsOn(CO_ATTIVO) && consMissing().length === 0;
const pairExists = (a, b) => consPairs().some(([x,y]) => (norm(x) === norm(a) && norm(y) === norm(b)) || (norm(x) === norm(b) && norm(y) === norm(a)));
const needsConsent = (a, b) => a !== b && consActive() && pairExists(a, b);
const hasConsent = (a, b) => coIsOn(coCons(a, b, "OK"));
function myTratte(){
  const me = selName();
  return consPairs().filter(([a,b]) => norm(a) === norm(me) || norm(b) === norm(me)).map(([a,b]) => norm(a) === norm(me) ? b : a);
}
function consState(other){
  const me = selName();
  return { ricOut: coIsOn(coCons(me, other, "RIC")), okOut: hasConsent(me, other),
           ricIn: coIsOn(coCons(other, me, "RIC")), okIn: hasConsent(other, me) };
}
function pathPosts(fromBk, toBk){
  // percorso più corto sul grafo degli itinerari, per sapere quali tratte di linea attraversa
  const prev = {[fromBk]: null}, q = [fromBk];
  while(q.length){ const b = q.shift(); if(b === toBk) break;
    for(const st of Object.values(P.st)) if(st.bka === b && P.bk[st.bkb] && !(st.bkb in prev)){ prev[st.bkb] = b; q.push(st.bkb); } }
  if(!(toBk in prev)) return null;
  const chain = []; for(let b = toBk; b !== null; b = prev[b]) chain.unshift(b);
  const hops = [];
  for(let i = 1; i < chain.length; i++){ const a = postOfBlock(chain[i-1]), b = postOfBlock(chain[i]); if(a !== b) hops.push([a, b]); }
  return hops;
}
function missingConsents(fromBk, toBk){
  const hops = pathPosts(fromBk, toBk); if(!hops) return null;
  return hops.filter(([a,b]) => needsConsent(a, b) && !hasConsent(a, b)).map(([a,b]) => b);
}
function platformSet(){
  const mine = new Set(stationBlocks()), plat = new Set();
  for(const l of Object.values(P.location)) (l.blocks || "").split(",").map(s => s.trim()).forEach(b => { if(mine.has(b)) plat.add(b); });
  if(!plat.size) mine.forEach(b => { if(/bin|bk\d/i.test(b)) plat.add(b); });
  return plat;
}
const isRes = id => !!(P.bk[id] && P.bk[id].reserved === "true");
const occ = id => !!(P.bk[id] && P.bk[id].locid && !isRes(id));
const isClosed = id => P.bk[id] && P.bk[id].state === "closed";
const swCmds = st => st.cmds.filter(c => P.sw[c.id] && !isPL(P.sw[c.id]));
const plClosed = sw => (sw.state || "straight") === CONFIG.plChiuso;
function routeFormed(st){ const c = swCmds(st); return c.length > 0 && c.every(x => (P.sw[x.id].state || "straight") === x.cmd); }
function routeBlockedBy(st){
  const mine = new Set(swCmds(st).map(c => c.id));
  return Object.values(P.st).find(o => o.id !== st.id && o.status === "1" && swCmds(o).some(c => mine.has(c.id)));
}
function swLockedBy(id){ return Object.values(P.st).find(o => o.status === "1" && swCmds(o).some(c => c.id === id)); }
function highlightRoutes(){
  const set = new Set(Object.values(P.st).filter(s => s.status === "1").map(s => s.id));
  if(S.lastRoute && P.st[S.lastRoute] && routeFormed(P.st[S.lastRoute])) set.add(S.lastRoute);
  return set;
}



/* il televisore non comanda nulla: niente itinerari né conferme */
function say(){}
function idleMsg(){ return ""; }
function keyName(k){ return k; }
function endKey(b){ return b; }
S.role = "pubblico";
const REG = { id: null }; function regRender(){}

let T = null;
function send(xml){
  if(S.link !== "live" || !T){ say("Nessun collegamento: comando non inviato", true); return false; }
  T.send(xml); return true;
}
function codes(){ return ` controlcode="${esc(store.get("ctrl",""))}" slavecode="${esc(store.get("slave",""))}" throttleid="${esc("banco-" + selName())}"`; }
const cmd = {
  swFlip: id => `<sw${codes()} cmd="flip" id="${esc(id)}" manualcmd="true"/>`,
  swSet: (id, c) => `<sw${codes()} cmd="${c}" id="${esc(id)}" manualcmd="true"/>`,
  sg: (id, c) => `<sg${codes()} cmd="${c}" id="${esc(id)}"/>`,
  co: id => `<co${codes()} cmd="flip" id="${esc(id)}"/>`,
  coSet: (id, on) => `<co${codes()} cmd="${on ? "on" : "off"}" id="${esc(id)}"/>`,
  swService: (id, ok) => `<sw${codes()} cmd="${ok ? "open" : "close"}" id="${esc(id)}"/>`,
  lcGoto: (id, bk) => `<lc${codes()} id="${esc(id)}" cmd="gotoblock" blockid="${esc(bk)}"/>`,
  st: id => `<st${codes()} cmd="test" id="${esc(id)}"/>`,
  bk: (id, state) => `<bk${codes()} id="${esc(id)}" state="${state}"/>`,
  lcStop: id => `<lc${codes()} id="${esc(id)}" cmd="stop"/>`,
  lcV0: id => `<lc${codes()} id="${esc(id)}" V="0" dir="${esc(P.lc[id]?.dir || "true")}"/>`,
  lcGo: id => `<lc${codes()} id="${esc(id)}" cmd="go"/>`,
  lcSpeed: (id, v, dir) => `<lc${codes()} id="${esc(id)}" V="${v}" dir="${dir}"/>`,
  fn: (id, n, on) => `<fn${codes()} id="${esc(id)}" fnchanged="${n}"${n ? ` group="${Math.floor((n - 1) / 4) + 1}"` : ""} f${n}="${on}"/>`,
  sys: c => `<sys${codes()} cmd="${c}" informall="true"/>`
};

class LiveTransport {
  constructor(){ this.ws = null; this.retry = 0; this.hb = null; }
  async plan(){ const r = await fetch("plan.xml?banco-" + Date.now(), {cache:"no-store"}); if(!r.ok) throw new Error("HTTP " + r.status); return r.text(); }
  async start(){
    S.link = "connecting"; render();
    try{ P = parsePlan(await this.plan()); onPlanLoaded(); }
    catch(e){ this.fail("Impossibile leggere plan.xml: " + e.message); return; }
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    try{ this.ws = new WebSocket(`${proto}//${location.host}`, "rcp"); }catch(e){ this.fail(e.message); return; }
    this.ws.onopen = () => {
      this.retry = 0; S.link = "live"; S.lastMsg = Date.now(); render(); say(idleMsg());
      this.ws.send('<sys cmd="getstate"/>');
      clearInterval(this.hb);
      this.hb = setInterval(() => {
        if(this.ws && this.ws.readyState === 1) this.ws.send('<sys cmd="getstate"/>');
        if(Date.now() - S.lastMsg > CONFIG.staleSec * 1000){ try{ this.ws.close(); }catch(e){} }
      }, CONFIG.heartbeatSec * 1000);
    };
    this.ws.onmessage = ev => handleMessage(String(ev.data));
    this.ws.onclose = () => this.fail();
    this.ws.onerror = () => {};
  }
  fail(why){
    clearInterval(this.hb); this.ws = null;
    S.link = P ? "offline" : "connecting"; render();
    if(!P && why) say(`Il banco deve essere aperto dal server web di Rocrail (http://pc-rocrail/banco.html). ${why}`, true, true);
    const wait = Math.min(10000, 1000 * Math.pow(2, this.retry++));
    clearTimeout(this.rt); this.rt = setTimeout(() => this.start(), wait);
  }
  send(xml){ if(this.ws && this.ws.readyState === 1) this.ws.send(xml); }
}

function handleMessage(msg){
  S.lastMsg = Date.now();
  const m = msg.match(/^\s*<([a-zA-Z]+)/); if(!m || !P) return;
  let el; try{ el = new DOMParser().parseFromString(msg, "text/xml").documentElement; }catch(e){ return; }
  if(!el || el.nodeName === "parsererror") return;
  const a = {}; for(const at of el.attributes) a[at.name] = at.value;
  const id = a.id;
  switch(m[1]){
    case "bk": if(P.bk[id]){
        const was = P.bk[id].locid;
        for(const k of ["state","locid","reserved","entering"]) if(k in a) P.bk[id][k] = a[k];
        if(P.bk[id].locid && P.bk[id].locid !== was) S.since[id] = Date.now();
        if(P.bk[id].locid && P.lc[P.bk[id].locid] && P.bk[id].reserved !== "true") P.lc[P.bk[id].locid].blockid = id;
        const L = P.bk[id].locid;
        if(L && occ(id) && L !== was){
          const prev = S.lastBlk[L]; S.lastBlk[L] = id;
          if(inPost(Z(P.bk[id]))) say(`${lcName(L)} su ${bkName(id)}`);
          // il posto che ha dato il consenso lo libera quando il treno arriva nel suo territorio
          if(prev && cs() && S.link === "live" && inPost(Z(P.bk[id]))){
            const from = postOfBlock(prev), me = selName();
            if(from !== me && pairExists(from, me) && hasConsent(from, me)){ send(cmd.coSet(coCons(from, me, "OK"), false)); say(`${lcName(L)} arrivato da ${from}: consenso liberato`); }
          }
        }
      } break;
    case "sw": if(P.sw[id]){ Object.assign(P.sw[id], a);
        const sw = P.sw[id];
        confirmPending("sw:" + id, isPL(sw) ? `${swName(id)}: barriere ${plClosed(sw) ? "abbassate" : "alzate"}` : `${swName(id)} in ${sw.state === "straight" ? "normale" : "rovescio"}`);
        checkRoutePending(); } break;
    case "sg": if(P.sg[id]) Object.assign(P.sg[id], a); break;
    case "fb": if(P.fb[id]) P.fb[id].state = a.state; break;
    case "co": if(P.co[id]) P.co[id].state = a.state; else if(id) P.co[id] = a; break;
    case "st": if(P.st[id] && "status" in a) P.st[id].status = a.status; break;
    case "lc": if(P.lc[id]) Object.assign(P.lc[id], a); else if(id) P.lc[id] = a; if(id === REG.id) regRender(); break;
    case "fn": if(P.lc[id]){ for(const k in a) if(/^f\d+$/.test(k)) P.lc[id][k] = a[k]; if("f0" in a) P.lc[id].fn = a.f0; if(id === REG.id) regRender(); } break;
    case "clock": if(a.time) S.clock = {t:+a.time, div:+(a.divider||1), at:Date.now()}; drawClock(); break;
    case "state": if("power" in a) S.power = a.power === "true"; break;
    case "sys":
      if(a.cmd === "stop" || a.cmd === "ebreak") S.power = false;
      if(a.cmd === "go") S.power = true;
      if(a.cmd === "shutdown") S.link = "offline";
      break;
    case "model": if(["add","modify","remove","merge"].includes(a.cmd)) resyncSoon(); break;
  }
  render();
}
let resyncT = 0;
function resyncSoon(){ clearTimeout(resyncT); resyncT = setTimeout(async () => {
  try{ const keep = P; P = parsePlan(await T.plan()); if(!P.zlevel.length) P = keep; render(); say("Piano aggiornato da Rocview"); }catch(e){}
}, 1500); }

function markPending(key, label){
  S.pending.set(key, Date.now()); render();
  setTimeout(() => { if(S.pending.has(key)){ S.pending.delete(key); render(); say(`${label}: nessuna conferma da Rocrail`, true); } }, CONFIG.confirmSec * 1000);
}
function confirmPending(key, msg){ if(S.pending.has(key)){ S.pending.delete(key); if(msg) say(msg); } }
function checkRoutePending(){
  for(const key of [...S.pending.keys()]) if(key.startsWith("st:")){
    const st = P.st[key.slice(3)];
    if(st && routeFormed(st)) confirmPending(key, `Itinerario ${keyName(endKey(st.bka))} → ${keyName(endKey(st.bkb))} formato`);
  }
}

/* ======================================================================
   DEMO: simulatore locale del vostro piano (stessi messaggi di Rocrail)
   ====================================================================== */
class DemoTransport {
  constructor(){
    this.W = parsePlan(DEMO_PLAN_XML); this.down = false; this.power = true;
    const W = this.W;
    for(const b of Object.values(W.bk)){ b.state = b.state || "open"; b.locid = ""; b.reserved = "false"; b.entering = "false"; }
    for(const s of Object.values(W.sw)) s.state = isPL(s) ? (CONFIG.plChiuso === "turnout" ? "straight" : "turnout") : (s.state || "straight");
    for(const s of Object.values(W.sg)) s.state = s.state || "red";
    for(const s of Object.values(W.st)) s.status = "0";
    const start = { "ALn668 Padane":"CAS_bk2", "E645 004":"CRE_BIN1", "FLIRT":"BAZ_BIN2", "ALn668 FER":"VGN_BIN1", "L901":"CAS_TRONCOMERCI" };
    for(const [lc, bk] of Object.entries(start)) if(W.lc[lc] && W.bk[bk]){ W.bk[bk].locid = lc; W.lc[lc].blockid = bk; W.lc[lc].dir = "true"; W.lc[lc].V = "0"; }
    this.movers = ["ALn668 Padane","E645 004","FLIRT","ALn668 FER"].map((id,i) => ({id, next: Date.now() + 5000 + i*4000, stopped:false, busy:false, wait:0}));
    this.plats = new Set(); for(const l of Object.values(W.location)) (l.blocks||"").split(",").forEach(b => { if(W.bk[b.trim()]) this.plats.add(b.trim()); });
    this.clockT = Math.floor(new Date(2026,8,25,17,50).getTime()/1000); this.div = 2;
    this.simReq = new Set(); this.nextReq = Date.now() + 25000;
    setInterval(() => this.tick(), 500);
  }
  plan(){ return Promise.resolve(this.serialize()); }
  // nella demo gli altri posti sono simulati: concedono i consensi e ogni tanto ne chiedono uno
  postOf(bk){
    const b = this.W.bk[bk]; if(!b) return null;
    const raw = (this.W.zlevel.find(l => String(l.z) === String(b.z)) || {}).title, t = (CONFIG.nomi || {})[raw] || raw;
    for(const [p, l] of Object.entries(CONFIG.posti || {})) if(l.some(n => norm(n) === norm(t))) return p;
    return t;
  }
  setCo(id, st){ const c = this.W.co[id]; if(!c) return; c.state = st; this.emit(`<co id="${esc(id)}" state="${st}"/>`); }
  serialize(){
    const W = this.W, a = o => Object.entries(o).filter(([k,v]) => typeof v === "string").map(([k,v]) => ` ${k}="${esc(v)}"`).join("");
    let x = "<plan>";
    for(const z of W.zlevel) x += `<zlevel${a(z)}/>`;
    for(const t of ["tk","sw","sg","bk","fb","co","tx","lc","location"]) for(const o of Object.values(W[t])) x += `<${t}${a(o)}/>`;
    for(const s of Object.values(W.st)) x += `<st${a(s)}>${s.cmds.map(c => `<swcmd${a(c)}/>`).join("")}</st>`;
    return x + "</plan>";
  }
  async start(){
    S.link = "connecting"; render();
    await new Promise(r => setTimeout(r, 350));
    if(this.down){ this.fail(); return; }
    P = parsePlan(this.serialize()); onPlanLoaded();
    S.link = "live"; S.lastMsg = Date.now(); render(); say(idleMsg());
    this.emit(`<state power="${this.power}"/>`); this.emitClock();
  }
  fail(){ S.link = P ? "offline" : "connecting"; render(); clearTimeout(this.rt); this.rt = setTimeout(() => this.start(), 3000); }
  kill(){ this.down = true; this.fail(); }
  revive(){ this.down = false; }
  emit(xml){ if(!this.down) setTimeout(() => { if(!this.down) handleMessage(xml); }, 30); }
  emitClock(){ this.emit(`<clock cmd="sync" time="${Math.floor(this.clockT)}" divider="${this.div}"/>`); }
  setBk(id, o){ const b = this.W.bk[id]; Object.assign(b, o); this.emit(`<bk id="${esc(id)}" state="${b.state}" locid="${esc(b.locid)}" reserved="${b.reserved}" entering="${b.entering}"/>`); }
  setLc(id, o){ Object.assign(this.W.lc[id], o); const l = this.W.lc[id]; this.emit(`<lc id="${esc(id)}" blockid="${esc(l.blockid||"")}" destblockid="${esc(l.destblockid||"")}" V="${l.V||0}" dir="${l.dir||"true"}" blockenterside="${l.blockenterside||"true"}"/>`); }
  setSw(id, state, delay){ setTimeout(() => { this.W.sw[id].state = state; this.emit(`<sw id="${esc(id)}" state="${state}"/>`); }, delay); }
  setSg(id, state){ if(this.W.sg[id]){ this.W.sg[id].state = state; this.emit(`<sg id="${esc(id)}" state="${state}"/>`); } }
  applyRoute(st, stagger){
    st.cmds.forEach((c,i) => {
      if(this.W.sw[c.id]) this.setSw(c.id, c.cmd, stagger ? 220*(i+1) : 0);
      else if(this.W.sg[c.id]) this.setSg(c.id, c.cmd === "aspect" ? "green" : c.cmd);
    });
  }
  send(xml){
    if(this.down) return;
    const el = new DOMParser().parseFromString(xml, "text/xml").documentElement, g = n => el.getAttribute(n), W = this.W, tag = el.nodeName;
    if(tag === "sw" && W.sw[g("id")] && (g("cmd") === "close" || g("cmd") === "open")){
      const s = W.sw[g("id")]; s.operable = g("cmd") === "open" ? "true" : "false";
      this.emit(`<sw id="${esc(s.id)}" state="${s.state}" operable="${s.operable}"/>`); return;
    }
    if(tag === "sw" && W.sw[g("id")]){
      const s = W.sw[g("id")], c = g("cmd");
      this.setSw(s.id, c === "flip" ? (s.state === "straight" ? "turnout" : "straight") : c, isPL(s) ? 900 : 350);
    }
    if(tag === "sg" && W.sg[g("id")]) this.setSg(g("id"), g("cmd") === "flip" ? (W.sg[g("id")].state === "red" ? "green" : "red") : g("cmd"));
    if(tag === "co" && W.co[g("id")]){
      const id = g("id"), c = W.co[id], cm = g("cmd");
      this.setCo(id, cm === "on" ? "on" : cm === "off" ? "off" : (c.state === "on" ? "off" : "on"));
      if(/_RIC$/.test(id) && W.co[id].state === "on" && !this.simReq.has(id))
        setTimeout(() => { if(W.co[id].state === "on"){ this.setCo(id, "off"); this.setCo(id.replace(/_RIC$/, "_OK"), "on"); } }, 3000);
      if(/_RIC$/.test(id) && W.co[id].state === "off") this.simReq.delete(id);
    }
    if(tag === "st" && W.st[g("id")]) this.applyRoute(W.st[g("id")], true);
    if(tag === "bk" && W.bk[g("id")] && g("state")) this.setBk(g("id"), {state: g("state")});
    if(tag === "fn" && W.lc[g("id")]){ const L = W.lc[g("id")]; let x = `<fn id="${esc(L.id)}"`; for(const at of el.attributes) if(/^f\d+$/.test(at.name)){ L[at.name] = at.value; x += ` ${at.name}="${at.value}"`; } this.emit(x + "/>"); }
    if(tag === "lc" && W.lc[g("id")] && g("V") !== null && !g("cmd")){
      const L = W.lc[g("id")], m = this.movers.find(x => x.id === L.id);
      if(m){ m.stopped = true; }
      this.manual = this.manual || {};
      L.V = g("V"); if(g("dir")) L.dir = g("dir");
      this.manual[L.id] = this.manual[L.id] || {acc: 0};
      this.setLc(L.id, {});
      return;
    }
    if(tag === "lc" && W.lc[g("id")]){
      const m = this.movers.find(x => x.id === g("id"));
      if(g("cmd") === "stop" || g("V") === "0"){ if(m) m.stopped = true; this.setLc(g("id"), {V:"0"}); }
      if(g("cmd") === "go" && m){ m.stopped = false; m.next = Date.now() + 1500; }
      if(g("cmd") === "gotoblock" && W.bk[g("blockid")]){
        let mm = m || (this.movers.push({id: g("id"), next: 0, stopped: false, busy: false, wait: 0}), this.movers[this.movers.length - 1]);
        mm.stopped = false; mm.next = Date.now() + 1500; mm.wait = -30;
        this.setLc(g("id"), {destblockid: g("blockid")});
      }
    }
    if(tag === "sys"){
      if(g("cmd") === "getstate") this.emit(`<state power="${this.power}"/>`);
      if(g("cmd") === "ebreak" || g("cmd") === "stop"){ this.power = false; this.emit(`<sys cmd="${g("cmd")}"/>`); this.emit(`<state power="false"/>`); }
      if(g("cmd") === "go"){ this.power = true; this.emit(`<sys cmd="go"/>`); this.emit(`<state power="true"/>`); }
    }
  }
  path(from, to){
    const W = this.W, prev = {[from]:null}, q = [from];
    while(q.length){ const b = q.shift(); if(b === to) break;
      for(const st of Object.values(W.st)) if(st.bka === b && W.bk[st.bkb] && !(st.bkb in prev) && !st.cmds.some(c => W.sw[c.id] && W.sw[c.id].operable === "false")){ prev[st.bkb] = st; q.push(st.bkb); } }
    if(!(to in prev)) return null;
    const out = []; for(let b = to; prev[b]; b = prev[b].bka) out.unshift(prev[b]); return out;
  }
  tick(){
    const now = Date.now(), W = this.W;
    const before = Math.floor(this.clockT/60); this.clockT += 0.5 * this.div;
    if(Math.floor(this.clockT/60) !== before) this.emitClock();
    if(this.down || !this.power) return;
    // loco in manovra: avanzano di blocco in blocco seguendo i deviatoi come sono messi
    for(const [id, mm] of Object.entries(this.manual || {})){
      const L = W.lc[id], v = +L.V || 0; if(!v || !L.blockid) continue;
      mm.acc += v * .5;
      if(mm.acc < 220) continue;
      mm.acc = 0;
      const st = Object.values(W.st).find(st => st.bka === L.blockid && W.bk[st.bkb] && !W.bk[st.bkb].locid && W.bk[st.bkb].reserved !== "true" &&
        st.cmds.filter(c => W.sw[c.id] && !isPL(W.sw[c.id])).every(c => W.sw[c.id].state === c.cmd));
      if(!st) continue;
      this.setBk(st.bkb, {locid: id, reserved: "false", entering: "false"}); this.setBk(st.bka, {locid: ""});
      this.setLc(id, {blockid: st.bkb});
    }
    if(now > this.nextReq && W.co.CONS_ATTIVO && W.co.CONS_ATTIVO.state === "on"){
      this.nextReq = now + 45000 + Math.random() * 30000;
      const cand = [];
      for(const [a,b] of (CONFIG.consensi || [])) for(const [x,y] of [[a,b],[b,a]]){
        const r = coCons(x,y,"RIC"), k = coCons(x,y,"OK"), r2 = coCons(y,x,"RIC"), k2 = coCons(y,x,"OK");
        if(W.co[r] && [r,k,r2,k2].every(id => W.co[id] && W.co[id].state !== "on")) cand.push(r);
      }
      const r = cand[Math.floor(Math.random() * cand.length)];
      if(r){ this.simReq.add(r); this.setCo(r, "on"); setTimeout(() => { if(W.co[r].state === "on"){ this.setCo(r, "off"); this.simReq.delete(r); } }, 30000); }
    }
    for(const m of this.movers){
      if(m.stopped || m.busy || now < m.next) continue;
      const lc = W.lc[m.id], at = lc.blockid;
      if(!lc.destblockid || lc.destblockid === at){
        const opts = [...this.plats].filter(b => W.bk[b].z !== W.bk[at].z && this.path(at, b));
        if(!opts.length){ m.next = now + 5000; continue; }
        this.setLc(m.id, {destblockid: opts[Math.floor(Math.random()*opts.length)]});
      }
      const p = this.path(at, lc.destblockid), st = p && p[0];
      const free = st && W.bk[st.bkb].state !== "closed" && !W.bk[st.bkb].locid && W.bk[st.bkb].reserved !== "true" &&
        !Object.values(W.st).some(o => o.status === "1" && o.cmds.some(c => st.cmds.some(d => d.id === c.id && W.sw[c.id] && !isPL(W.sw[c.id]))));
      if(!free){ m.wait += 1; m.next = now + 2000; if(m.wait > 12){ m.wait = 0; this.setLc(m.id, {destblockid:""}); } continue; }
      if(m.wait < 0) m.wait = 0;
      m.wait = 0; m.busy = true;
      st.status = "1"; this.emit(`<st id="${esc(st.id)}" status="1"/>`);
      this.applyRoute(st, false);
      const pls = st.cmds.filter(c => W.sw[c.id] && isPL(W.sw[c.id]));
      pls.forEach(c => this.setSw(c.id, CONFIG.plChiuso, 0));
      this.setBk(st.bkb, {reserved:"true", locid: m.id});
      this.setLc(m.id, {V:"60", blockenterside: Math.random() < .5 ? "true" : "false"});
      const hop = () => {
        if(m.stopped || !this.power){ setTimeout(hop, 1000); return; }
        this.setBk(st.bkb, {entering:"true"});
        setTimeout(() => {
          this.setBk(st.bkb, {reserved:"false", entering:"false", locid: m.id});
          this.setBk(st.bka, {locid:""});
          st.status = "0"; this.emit(`<st id="${esc(st.id)}" status="0"/>`);
          for(const c of st.cmds) if(W.sg[c.id]) this.setSg(c.id, "red");
          pls.forEach(c => this.setSw(c.id, CONFIG.plChiuso === "turnout" ? "straight" : "turnout", 600));
          const pa = this.postOf(st.bka), pb = this.postOf(st.bkb), okId = coCons(pa, pb, "OK");
          if(pa !== pb && W.co[okId] && W.co[okId].state === "on") setTimeout(() => this.setCo(okId, "off"), 800);
          const arrived = st.bkb === lc.destblockid;
          this.setLc(m.id, {blockid: st.bkb, V: arrived ? "0" : "60", destblockid: arrived ? "" : lc.destblockid});
          m.busy = false; m.next = Date.now() + (arrived ? 14000 + Math.random()*16000 : 900);
        }, 3200);
      };
      setTimeout(hop, 2600);
    }
  }
}



/* ======================================================================
   DISEGNO DI UNA STAZIONE (stesse regole del banco, senza comandi)
   ====================================================================== */
/*SIMBOLI-INIZIO*/
/* ======================================================================
   SIMBOLI DEL QUADRO (condivisi tra banco.html e linea.html)
   Casella base = orientamento "west", unità = una casella di Rocrail.
   north/east/south sono rotazioni antiorarie di 90°, come nei temi Rocrail.
   Due stili:
   - "acei":   banco a luci su fondo scuro, binari fatti di lampadine (tablet)
   - "tavola": schema d'impianto a china su carta (televisore)
   Il disegno è a strati: sotto (strade), corpo dei binari, luci, dettagli.
   ====================================================================== */
const ORI = { west:0, north:1, east:2, south:3 };
function footprint(it, kind){
  const vertical = it.ori === "north" || it.ori === "south";
  let w = 1;
  if(kind === "bk") w = it.smallsymbol === "true" ? 2 : 4;
  if(kind === "sw" && /^(dcrossing|ccrossing)/.test(it.type||"")) w = 2;
  return vertical ? {fw:1, fh:w, bw:w} : {fw:w, fh:1, bw:w};
}
const TEMI = {
  acei: {
    nome:"acei", fondo:"#2A2E2C", giunto:"#232725", luce:"#353A37", ombra:"#1D201F",
    solco:"#141715", spenta:"#4A514D", rotta:"#FFF4D6", occ:"#FF3B2B", res:"#FFB43A",
    inchiostro:"#C6CCC7", morto:"#3A403C", finestra:"#0A0C0B", cornice:"#474D49", testoLibero:"#7F8983", targa:"#141715"
  },
  // ACC moderno: fondo nero, binari grossi a tinta piena, pensato per schermi grandi
  acc: {
    nome:"acc", fondo:"#0A0D11", giunto:"#0F141A", luce:"#0A0D11", ombra:"#0A0D11",
    solco:"#5A6472", spenta:"#5A6472", rotta:"#2FD46B", occ:"#FF4136", res:"#FFD21F",
    inchiostro:"#E6E9EE", morto:"#252C35", finestra:"#000000", cornice:"#3A4452", testoLibero:"#7C8796", targa:"#141A22"
  },
  tavola: {
    nome:"tavola", fondo:"#EFE7D2", giunto:"#E2D8BF", luce:"#F6F0E0", ombra:"#DDD2B6",
    solco:"#1E1B16", spenta:"#1E1B16", rotta:"#2E7D4F", occ:"#C8261B", res:"#D98A00",
    inchiostro:"#1E1B16", morto:"#A89E88", finestra:"#F7F2E4", cornice:"#1E1B16", testoLibero:"#6B6352", targa:"#1E1B16"
  }
};
let TEMA = TEMI.acei;
// COL resta per compatibilità: stati luminosi e inchiostro del tema corrente
const COL = { get off(){ return TEMA.spenta; }, get route(){ return TEMA.rotta; }, get occ(){ return TEMA.occ; }, get res(){ return TEMA.res; },
  get body(){ return TEMA.inchiostro; }, get plate(){ return TEMA.targa; } };
const swOut = sw => !!sw && (sw.operable === "false" || sw.closed === "true" || sw.state === "closed");
function simboliDefs(){
  const t = TEMA;
  let d = `<filter id="glow" filterUnits="userSpaceOnUse" x="-999" y="-999" width="2000" height="2000"><feGaussianBlur stdDeviation="${t.nome === "acei" ? .05 : .02}"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  if(t.nome === "acc") d += `<pattern id="piastrella" width="1" height="1" patternUnits="userSpaceOnUse">
      <rect width="1" height="1" fill="${t.fondo}"/><circle cx="0" cy="0" r=".018" fill="#1A222C"/></pattern>`;
  else if(t.nome === "acei") d += `<pattern id="piastrella" width="1" height="1" patternUnits="userSpaceOnUse">
      <rect width="1" height="1" fill="${t.fondo}"/>
      <path d="M.012 .988 V.012 H.988" stroke="${t.luce}" stroke-width=".024" fill="none"/>
      <path d="M.988 .012 V.988 H.012" stroke="${t.ombra}" stroke-width=".024" fill="none"/></pattern>`;
  else d += `<pattern id="piastrella" width="1" height="1" patternUnits="userSpaceOnUse">
      <rect width="1" height="1" fill="${t.fondo}"/>
      <path d="M0 0 H1 M0 0 V1" stroke="${t.giunto}" stroke-width=".012" fill="none"/></pattern>`;
  return d;
}
const SIMBOLI_DEFS_FN = simboliDefs;
const GEO = {
  straight: "M-.5 0 H.5",
  // curve e deviate a 45° come le disegna Rocview: così le catene di curve restano diagonali dritte
  curveWS:  "M-.5 0 L0 .5",
  branchES: "M.5 0 L0 .5",
  branchEN: "M.5 0 L0 -.5",
  line: (x1, x2) => `M${x1} 0 H${x2}`
};
function tileParts(k, it, ctx){
  const t = TEMA, acei = t.nome === "acei", acc = t.nome === "acc";
  const hi = ctx.hi, routeSw = ctx.routeSw || new Set();
  const onRoute = o => o.routeids && o.routeids.split(",").some(r => hi.has(r.trim()));
  const fbOn = id => P.fb[id] && P.fb[id].state === "true";
  const lampOf = o => {
    if((o.blockid && occ(o.blockid)) || (o.sensorid && fbOn(o.sensorid))) return t.occ;
    if(o.blockid && isRes(o.blockid)) return t.res;
    if(onRoute(o)) return t.rotta;
    return t.spenta;
  };
  const f = footprint(it, k), rot = -90 * (ORI[it.ori] || 0), hw = f.bw / 2;
  const cx = +it.x + f.fw/2, cy = +it.y + f.fh/2;
  let under = "", body = "", lamp = "", over = "";
  const lit = c => c !== t.spenta;
  // un binario: nel banco è un solco scuro con una fila di lampadine; nella tavola è una riga a china
  const rail = (d, c, blink) => {
    const bl = blink ? ' class="blink"' : "";
    if(acc){
      // binario a tinta piena: il colore stesso è lo stato
      lamp += `<path d="${d}" fill="none" stroke="${c}" stroke-width=".3" stroke-linecap="round"${lit(c) ? ' filter="url(#glow)"' : ""}${bl}/>`;
    } else if(acei){
      body += `<path d="${d}" fill="none" stroke="${t.solco}" stroke-width=".24" stroke-linecap="round"/>`;
      lamp += `<path d="${d}" fill="none" stroke="${c}" stroke-width=".11" stroke-linecap="round" stroke-dasharray=".13 .2033" stroke-dashoffset="-.1017"${lit(c) ? ' filter="url(#glow)"' : ""}${bl}/>`;
    } else {
      if(lit(c)) under += `<path d="${d}" fill="none" stroke="${c}" stroke-width=".3" stroke-linecap="round" opacity="${c === t.rotta ? .55 : .75}"${bl}/>`;
      body += `<path d="${d}" fill="none" stroke="${t.solco}" stroke-width=".075" stroke-linecap="round"/>`;
    }
  };
  const deadLeg = d => {
    body += acc ? `<path d="${d}" pathLength="1" fill="none" stroke="${t.morto}" stroke-width=".26" stroke-dasharray="0 .36 1" stroke-linecap="butt"/>`
      : acei
      ? `<path d="${d}" pathLength="1" fill="none" stroke="${t.morto}" stroke-width=".15" stroke-dasharray="0 .34 1" stroke-linecap="butt"/>`
      : `<path d="${d}" pathLength="1" fill="none" stroke="${t.morto}" stroke-width=".045" stroke-dasharray="0 .34 1"/>`;
  };
  const ink = t.inchiostro;

  if(k === "tk"){
    const c = lampOf(it), ty = it.type;
    if(ty === "curve") rail(GEO.curveWS, c);
    else if(ty === "buffer"){
      rail(GEO.line(-.5, .16), c);
      over += acc ? `<rect x=".14" y="-.26" width=".12" height=".52" rx=".03" fill="#9AA4B2"/>`
            : acei ? `<rect x=".16" y="-.22" width=".09" height=".44" rx=".03" fill="#8A928C"/>`
                   : `<path d="M.18 -.2 V.2" stroke="${ink}" stroke-width=".07"/><path d="M.18 -.2 L.3 -.1 M.18 .2 L.3 .1" stroke="${ink}" stroke-width=".03"/>`;
    }
    else if(ty === "connector") rail(GEO.straight, c);   // fine modulo: binario continuo, senza segni di giunto
    else {
      rail(GEO.straight, c);
      if((ty === "dir" || ty === "dirall") && !acc) over += `<path d="M.12 -.26 H-.12 M-.04 -.31 L-.12 -.26 L-.04 -.21" fill="none" stroke="${acei ? "#6F7872" : ink}" stroke-width=".035" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  else if(k === "fb"){
    const on = it.state === "true", c = on ? t.occ : (onRoute(it) ? t.rotta : t.spenta);
    rail(it.curve === "true" ? GEO.curveWS : GEO.straight, c);
    if(t.nome === "tavola"){ const p = it.curve === "true" ? [-.25, .25] : [0, 0];
      over += `<circle cx="${p[0]}" cy="${p[1]}" r=".07" fill="${on ? t.occ : t.fondo}" stroke="${ink}" stroke-width=".025"/>`; }
  }
  else if(k === "sg"){
    // segnale FS ad ala: ala orizzontale = via impedita, ala alzata a 45° = via libera
    rail(GEO.straight, onRoute(it) ? t.rotta : t.spenta);
    const st = it.state || "red", three = +(it.aspects || 2) >= 3;
    if(acc){
      // nello stile ACC il segnale è una testa luminosa su palo, grande e leggibile da lontano
      const col = st === "red" ? t.occ : st === "yellow" ? t.res : st === "white" ? "#F4F4F4" : t.rotta;
      over += `<path d="M.3 -.2 V-.5 M.2 -.2 H.4" stroke="#9AA4B2" stroke-width=".06" stroke-linecap="round"/>
        <circle cx=".3" cy="-.66" r=".17" fill="#000" stroke="#9AA4B2" stroke-width=".04"/><circle cx=".3" cy="-.66" r=".12" fill="${col}"${st !== "red" ? ' filter="url(#glow)"' : ""}/>`;
      const wrap0 = x => x ? `<g transform="translate(${cx} ${cy}) rotate(${rot})">${x}</g>` : "";
      return { under: wrap0(under), body: wrap0(body), lamp: wrap0(lamp), over: wrap0(over), f, cx, cy };
    }
    const up1 = st !== "red", up2 = st === "yellow" && three;
    const lampCol = st === "red" ? "#FF3B2B" : st === "yellow" ? "#FFC83A" : st === "white" ? "#F4F1E6" : "#48D17F";
    const pole = acei ? "#9AA29C" : ink;
    const arm = (y, up) => `<g transform="rotate(${up ? 45 : 0} .3 ${y})">
      <rect x="-.15" y="${y - .05}" width=".45" height=".1" rx=".015" fill="#C8281A" stroke="${acei ? "#4A0B05" : ink}" stroke-width=".012"/>
      <rect x="-.07" y="${y - .05}" width=".07" height=".1" fill="#F2EFE6"/></g>`;
    over += `<rect x=".22" y="-.2" width=".16" height=".05" rx=".01" fill="${pole}"/>
      <line x1=".3" y1="-.17" x2=".3" y2="-.72" stroke="${pole}" stroke-width=".04"/>
      ${arm(-.62, up1)}${three ? arm(-.42, up2) : ""}
      <circle cx=".3" cy="-.62" r=".03" fill="${pole}"/>
      <circle cx=".3" cy="-.77" r=".055" fill="${lampCol}" stroke="${acei ? "#000" : ink}" stroke-width=".015"${acei && st !== "red" ? ' filter="url(#glow)"' : ""}/>`;
  }
  else if(k === "sw" && isPL(it)){
    const chiuso = plClosed(it), pend = ctx.pending && ctx.pending.has("sw:" + it.id);
    if(acc){
      under += `<rect x="-.34" y="-.5" width=".68" height="1" fill="#1A212A"/><path d="M-.34 -.5 V.5 M.34 -.5 V.5" stroke="#3A4452" stroke-width=".04"/>`;
      rail(GEO.straight, lampOf(it));
      over += `<g${pend ? ' class="blink"' : ""}><rect x="-.42" y="-.46" width=".84" height=".14" rx=".03" fill="${chiuso ? t.occ : "#3A4452"}"/><rect x="-.42" y=".32" width=".84" height=".14" rx=".03" fill="${chiuso ? t.occ : "#3A4452"}"/></g>`;
      const wrap0 = x => x ? `<g transform="translate(${cx} ${cy}) rotate(${rot})">${x}</g>` : "";
      return { under: wrap0(under), body: wrap0(body), lamp: wrap0(lamp), over: wrap0(over), f, cx, cy };
    }
    under += acei ? `<rect x="-.3" y="-.5" width=".6" height="1" fill="#3A403C"/><path d="M-.3 -.5 V.5 M.3 -.5 V.5" stroke="#6F7872" stroke-width=".02" stroke-dasharray=".08 .06"/>`
                  : `<path d="M-.3 -.5 V.5 M.3 -.5 V.5" stroke="${ink}" stroke-width=".025"/>`;
    rail(GEO.straight, lampOf(it));
    const bar = (x, y, dx, dy) => [["#C9281A", 0], ["#F2EFE6", .08]].map(([c, off]) =>
      `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="${c}" stroke-width=".06" stroke-dasharray=".08 .08" stroke-dashoffset="${off}"/>`).join("");
    over += `<g${pend ? ' class="blink"' : ""}>` + (chiuso ? bar(-.38, -.34, .68, 0) + bar(.38, .34, -.68, 0) : bar(-.38, -.34, 0, -.34) + bar(.38, .34, 0, .34)) + `</g>`;
    over += `<circle cx="-.38" cy="-.34" r=".045" fill="${acei ? "#9AA29C" : ink}"/><circle cx=".38" cy=".34" r=".045" fill="${acei ? "#9AA29C" : ink}"/>`;
    if(chiuso) over += `<circle cx="-.38" cy="-.34" r=".03" fill="#FF3B2B" class="blink"/><circle cx=".38" cy=".34" r=".03" fill="#FF3B2B" class="blink"/>`;
  }
  else if(k === "sw"){
    const ty = it.type || "left", st = it.state || "straight", pend = ctx.pending && ctx.pending.has("sw:" + it.id);
    const c = (it.blockid && occ(it.blockid)) ? t.occ : (routeSw.has(it.id) || onRoute(it) ? t.rotta : t.spenta);
    if(ty === "left" || ty === "right" || ty === "threeway"){
      const legs = { straight: GEO.straight };
      if(ty === "left") legs.turnout = GEO.branchES;
      if(ty === "right") legs.turnout = GEO.curveWS;
      if(ty === "threeway"){ legs.left = GEO.branchES; legs.right = GEO.branchEN; }
      const active = st === "straight" ? "straight" : (legs[st] ? st : (legs.turnout ? "turnout" : "left"));
      for(const [n, d] of Object.entries(legs)) if(n !== active) deadLeg(d);
      rail(legs[active] || legs.straight, c, pend);
    }
    else if(ty === "crossing"){ rail(GEO.straight, c); rail("M0 -.5 V.5", c); }
    else {
      // deviatoio inglese (dcrossing): come in Rocview, dir="true" è l'inglese "sinistro" (diagonale \),
      // altrimenti (dir assente o "false") è il "destro" (diagonale /)
      const diag = it.dir === "true" ? `M${-hw + .2} -.5 L${hw - .2} .5` : `M${-hw + .2} .5 L${hw - .2} -.5`;
      rail(GEO.line(-hw, hw), c, pend);
      if(st === "straight") deadLeg(diag); else rail(diag, c, pend);
    }
    if(swOut(it)) over += `<path d="M-.3 -.3 L.3 .3 M-.3 .3 L.3 -.3" stroke="${t.occ}" stroke-width=".08" stroke-linecap="round"/>`;
  }
  else if(k === "bk"){
    const o = occ(it.id), r = isRes(it.id);
    rail(GEO.line(-hw, hw), o ? t.occ : r ? t.res : (onRoute(it) ? t.rotta : t.spenta));
    if(isClosed(it.id)) over += `<path d="M${-hw+.18} -.2 L${-hw+.46} .2 M${-hw+.18} .2 L${-hw+.46} -.2 M${hw-.46} -.2 L${hw-.18} .2 M${hw-.46} .2 L${hw-.18} -.2" stroke="${t.occ}" stroke-width=".07" stroke-linecap="round"/>`;
  }
  const wrap = s => s ? `<g transform="translate(${cx} ${cy}) rotate(${rot})">${s}</g>` : "";
  return { under: wrap(under), body: wrap(body), lamp: wrap(lamp), over: wrap(over), f, cx, cy };
}
/* finestrella del numero treno, nello stile del tema */
function trainWindow(cx, cy, ww, wh, vertical, txt, state, extra){
  const t = TEMA, acei = t.nome === "acei" || t.nome === "acc";
  const color = t.nome === "acc" ? (state === "occ" ? "#FFE14D" : state === "res" ? t.res : t.testoLibero)
    : state === "occ" ? (acei ? "#FFD27A" : t.occ) : state === "res" ? (acei ? "#FFB43A" : t.res) : t.testoLibero;
  let fs = extra.fs || .3;
  // sul televisore la finestrella può allargarsi oltre il blocco per tenere il testo grande
  if(extra.grow) ww = Math.min(Math.max(ww, txt.length * fs * .56 + .24), ww + extra.grow);
  if(txt.length * fs * .55 > ww - .1) fs = Math.max(extra.min || .17, (ww - .1) / (txt.length * .55));
  while(extra.trunc && txt.length > 3 && txt.length * fs * .55 > ww - .08) txt = txt.slice(0, -2) + "…";
  let lines = [txt];
  // nome che non entra nemmeno al carattere minimo: va a capo su due righe, spezzato allo spazio più centrale
  if(!extra.trunc && txt.length * fs * .55 > ww - .1 && txt.includes(" ")){
    let cut = -1;
    for(let i = 0; i < txt.length; i++) if(txt[i] === " " && (cut < 0 || Math.abs(i - txt.length / 2) < Math.abs(cut - txt.length / 2))) cut = i;
    lines = [txt.slice(0, cut), txt.slice(cut + 1)];
    const lungo = Math.max(lines[0].length, lines[1].length);
    fs = Math.max(.12, Math.min(extra.fs || .3, (wh - .06) / 2.1, (ww - .1) / (lungo * .55)));
  }
  // ultima difesa: il testo non deve mai uscire dalla finestrella (il nome intero resta nel tocco sul binario)
  lines = lines.map(l => { while(l.length > 3 && l.length * fs * .55 > ww - .08) l = l.slice(0, -2) + "…"; return l; });
  const frame = acei
    ? `<rect x="${-ww/2 - .035}" y="${-wh/2 - .035}" width="${ww + .07}" height="${wh + .07}" rx=".07" fill="${t.cornice}"/>
       <rect x="${-ww/2}" y="${-wh/2}" width="${ww}" height="${wh}" rx=".05" fill="${t.finestra}" stroke="${extra.edge || "#000"}" stroke-width="${extra.edgeW || .02}" ${extra.cls || ""} ${extra.dash || ""}/>`
    : `<rect x="${-ww/2}" y="${-wh/2}" width="${ww}" height="${wh}" fill="${t.finestra}" stroke="${extra.edge && extra.edge !== "#000" ? extra.edge : t.inchiostro}" stroke-width="${extra.edgeW || .03}" ${extra.cls || ""} ${extra.dash || ""}/>`;
  const style = acei ? "" : ` font-style="italic" letter-spacing=".01"`;
  return `<g transform="translate(${cx} ${cy})${vertical ? " rotate(-90)" : ""}">${frame}
    ${lines.map((l, i) => `<text x="0" y="${(.01 + (i - (lines.length - 1) / 2) * fs * 1.1).toFixed(3)}" font-size="${fs}" font-weight="${state !== "free" ? 700 : 500}" fill="${color}" text-anchor="middle" dominant-baseline="central"${style}>${esc(l)}</text>`).join("")}</g>`;
}

// stile del televisore: "acc" (ACC moderno, fondo nero) oppure "tavola" (schema a china). Anche con ?tema=tavola
const TEMA_TV = (new URLSearchParams(location.search).get("tema") || CONFIG.tema || "acc").toLowerCase();
TEMA = TEMI[TEMA_TV] || TEMI.acc;

function stationItems(z){
  const items = [], pl = new Set();
  for(const st of Object.values(P.st)) for(const c of st.cmds) if(isPL(P.sw[c.id])) pl.add(c.id);
  for(const k of ["tk","fb","sg","sw","bk"]) for(const it of Object.values(P[k]))
    if(Z(it) === z && !(k === "sw" && isPL(it) && !pl.has(it.id))) items.push([k,it]);
  return items;
}
function stationBox(z){
  let items = stationItems(z);
  if(+CONFIG.ruota[zTitle(z)] === 180){
    const l = P.zlevel.find(l => String(l.z ?? "0") === z) || {}, cx = +l.modviewcx, cy = +l.modviewcy;
    const opp = {west:"east", east:"west", north:"south", south:"north"};
    items = items.map(([k,it]) => { const f = footprint(it,k);
      return [k, Object.assign(Object.create(it), {x: cx - +it.x - f.fw, y: cy - +it.y - f.fh, ori: opp[it.ori || "west"]})]; });
  }
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const [k,it] of items){ const f = footprint(it,k); x0=Math.min(x0,+it.x); y0=Math.min(y0,+it.y); x1=Math.max(x1,+it.x+f.fw); y1=Math.max(y1,+it.y+f.fh); }
  if(!items.length){ x0 = y0 = 0; x1 = 4; y1 = 2; }
  const cons = items.filter(([k,it]) => k === "tk" && it.type === "connector").map(([,it]) => it);
  const west = cons.filter(c => (c.ori || "west") === "east").sort((a,b) => +a.x - +b.x)[0];
  const east = cons.filter(c => (c.ori || "west") === "west").sort((a,b) => +b.x - +a.x)[0];
  return {z, items, x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, westY: west ? +west.y + .5 : null, eastY: east ? +east.y + .5 : null};
}
function drawStation(box, hi){
  const routeSw = new Set(); hi.forEach(id => swCmds(P.st[id]).forEach(c => routeSw.add(c.id)));
  const ctx = {hi, routeSw};
  let under = "", body = "", lamp = "", over = "", top = "";
  for(const [k,it] of box.items){
    const tp = tileParts(k, it, ctx);
    under += tp.under; body += tp.body; lamp += tp.lamp; over += tp.over;
    if(k !== "bk") continue;
    const f = tp.f, cx = tp.cx, cy = tp.cy, o = occ(it.id), r = isRes(it.id), ent = it.entering === "true";
    const vertical = f.fh > f.fw;
    let txt = bkName(it.id);
    if((o || r) && it.locid) txt = lcName(it.locid);
    const acc = TEMA.nome === "acc", busyBk = o || r;
    const ww = (vertical ? f.fh : f.fw) - .3, wh = acc && busyBk ? .62 : .5;
    top += trainWindow(cx, cy, ww, wh, vertical, txt, o ? "occ" : r ? "res" : "free",
      acc ? (busyBk ? {fs: .46, min: .32, grow: 1.8, trunc: true, cls: ent ? 'class="blink"' : "", edge: o ? TEMA.occ : TEMA.res, edgeW: .05}
                    : {fs: .3, min: .22, trunc: true})
          : {fs: .36, min: .22, trunc: true, cls: ent ? 'class="blink"' : ""});
  }
  return under + body + lamp + over + top;
}

/* ======================================================================
   IMPAGINAZIONE: stazioni in ordine di linea, su una o più file,
   scegliendo la disposizione che le fa apparire più grandi
   ====================================================================== */
const PADX = .6, PADT = 1.5, PADB = .5, GAP = 2.4, VGAP = 1.1;
function stationList(){
  let zs = P.zlevel.map(l => String(l.z ?? "0"));
  if(CONFIG.stazioni.length){
    const want = CONFIG.stazioni.map(s => s.toLowerCase());
    zs = want.map(n => P.zlevel.find(l => (l.title||"").toLowerCase() === n)).filter(Boolean).map(l => String(l.z ?? "0"));
  }
  return zs.map(stationBox).filter(b => b.items.length);
}
function bestLayout(boxes, W, H){
  const n = boxes.length, bw = b => b.w + 2*PADX, bh = b => b.h + PADT + PADB;
  let best = null;
  for(let mask = 0; mask < (1 << Math.max(0, n-1)); mask++){
    const rows = [[]];
    boxes.forEach((b,i) => { rows[rows.length-1].push(b); if(i < n-1 && (mask >> i) & 1) rows.push([]); });
    if(CONFIG.righe && rows.length !== CONFIG.righe) continue;
    const rw = rows.map(r => r.reduce((s,b) => s + bw(b), 0) + GAP*(r.length-1));
    const rh = rows.map(r => Math.max(...r.map(bh)));
    const tw = Math.max(...rw), th = rh.reduce((s,h) => s+h, 0) + VGAP*(rows.length-1) + (rows.length > 1 ? .2 : 0);
    const M = rows.length > 1 ? 5 : 0;          // spazio per le scritte di "a capo" della linea
    const scale = Math.min(W / (tw + 2 + 2*M), H / (th + 1));
    if(!best || scale > best.scale) best = {rows, rw, rh, tw, th, scale, M};
  }
  return best;
}
function isModular(){ const ls = P.zlevel.filter(l => hasTrack(String(l.z ?? "0"))); return ls.length > 1 && ls.every(l => l.modviewx !== undefined && l.modviewx !== ""); }
function zl(z){ return P.zlevel.find(l => String(l.z ?? "0") === z) || {}; }
function modularSVG(){
  // stessa disposizione della vista moduli di Rocview: ogni modulo al suo posto, una linea sola
  const boxes = stationList(), hi = highlightRoutes();
  if(!boxes.length) return {svg:"", vb:"0 0 10 5"};
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const b of boxes){ const l = zl(b.z); b.ox = +l.modviewx || 0; b.oy = +l.modviewy || 0;
    x0 = Math.min(x0, b.x0 + b.ox); y0 = Math.min(y0, b.y0 + b.oy - 1); x1 = Math.max(x1, b.x1 + b.ox); y1 = Math.max(y1, b.y1 + b.oy); }
  const pad = .3;
  let svg = `<defs>${simboliDefs()}</defs>
    <rect x="-500" y="-500" width="1200" height="1200" fill="url(#piastrella)"/>`;   // il mosaico riempie tutto lo schermo
  let plates = "";
  for(const b of boxes){
    svg += `<g transform="translate(${b.ox} ${b.oy})">${drawStation(b, hi)}</g>`;
    const name = zTitle(b.z), busy = stationBlocks4(b.z).filter(occ).length;
    const w = name.length * .36 + .7 + (busy ? 1.6 : 0), cx = b.ox + b.x0 + b.w/2, y = b.oy + b.y0 - .95;
    const tw = name.length * .33;
    if(TEMA.nome === "acc"){
      const w2 = name.length * .42 + .6;
      plates += `<g><text x="${cx}" y="${y + .3}" font-size=".72" font-weight="700" fill="${TEMA.inchiostro}" text-anchor="middle" dominant-baseline="central">${esc(name)}</text>
        <rect x="${cx - w2/2}" y="${y + .78}" width="${w2}" height=".07" fill="#3A4452"/>
        ${busy ? `<rect x="${cx + w2/2 + .15}" y="${y + .02}" width=".62" height=".56" rx=".1" fill="${TEMA.occ}"/><text x="${cx + w2/2 + .46}" y="${y + .31}" font-size=".42" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central">${busy}</text>` : ""}</g>`;
      continue;
    }
    plates += `<g><text x="${cx}" y="${y + .34}" font-size=".56" font-style="italic" font-weight="600" letter-spacing=".02" fill="${TEMA.inchiostro}" text-anchor="middle" dominant-baseline="central">${esc(name)}</text>
      <path d="M${cx - tw/2 - .2} ${y + .74} H${cx + tw/2 + .2} M${cx - tw/2 - .2} ${y + .82} H${cx + tw/2 + .2}" stroke="${TEMA.inchiostro}" stroke-width=".025"/>
      ${busy ? `<circle cx="${cx + tw/2 + .55}" cy="${y + .34}" r=".14" fill="${TEMA.occ}"/>` : ""}</g>`;
  }
  return {svg: svg + plates, vb:`${x0 - pad} ${y0 - pad} ${x1 - x0 + 2*pad} ${y1 - y0 + 2*pad}`};
}
function lineSVG(){
  if(isModular()) return modularSVG();
  const W = DIM.w || 1200, H = DIM.h || 700;
  const boxes = stationList(); if(!boxes.length) return {svg:"", vb:"0 0 10 5"};
  const L = bestLayout(boxes, W, H), hi = highlightRoutes();
  let svg = `<defs>${simboliDefs()}</defs>`;
  const pos = {};                // posizione di ogni stazione nel disegno
  let y = .5;
  L.rows.forEach((row, ri) => {
    let x = 1 + L.M + (L.tw - L.rw[ri]) / 2;
    for(const b of row){
      const bw = b.w + 2*PADX, bh = b.h + PADT + PADB;
      const ox = x + PADX - b.x0, oy = y + PADT - b.y0;       // da coordinate Rocrail a coordinate del quadro
      svg += `<g><rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx=".25" fill="#141714"/>
        <g transform="translate(${ox} ${oy})"><rect x="${x+.12-ox}" y="${y+1.05-oy}" width="${bw-.24}" height="${bh-1.17}" rx=".12" fill="url(#piastrella)"/></g>
        <text x="${x+.35}" y="${y+.56}" font-size=".72" font-weight="600" fill="#EEEBE1" dominant-baseline="central">${esc(zTitle(b.z))}</text>`;
      const busy = stationBlocks4(b.z).filter(occ).length;
      if(busy) svg += `<circle cx="${x+bw-.5}" cy="${y+.56}" r=".22" fill="${COL.occ}" filter="url(#glow)"/><text x="${x+bw-.9}" y="${y+.58}" font-size=".44" fill="#C9C6BC" text-anchor="end" dominant-baseline="central">${busy} ${busy === 1 ? "treno" : "treni"}</text>`;
      svg += `<g transform="translate(${ox} ${oy})">${drawStation(b, hi)}</g></g>`;
      pos[b.z] = {x, y, bw, bh, ox, oy, box:b, row:ri};
      x += bw + GAP;
    }
    y += L.rh[ri] + VGAP;
  });
  // tratte di linea tra stazioni consecutive: bianche con itinerario in corso, col nome del treno
  for(let i = 0; i < boxes.length - 1; i++){
    const a = pos[boxes[i].z], b = pos[boxes[i+1].z];
    const running = Object.values(P.st).filter(st => st.status === "1" && st.bka && st.bkb &&
      ((zOf(st.bka) === a.box.z && zOf(st.bkb) === b.box.z) || (zOf(st.bka) === b.box.z && zOf(st.bkb) === a.box.z)));
    const lamp = running.length ? COL.route : COL.off;
    const loco = running.map(st => P.bk[st.bkb] && P.bk[st.bkb].locid).find(Boolean);
    const ay = a.oy + (a.box.eastY ?? (a.box.y0 + a.box.h/2)), by = b.oy + (b.box.westY ?? (b.box.y0 + b.box.h/2));
    const strip = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0E100F" stroke-width=".3"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lamp}" stroke-width=".1"${running.length ? ' filter="url(#glow)"' : ""}/>`;
    if(a.row === b.row){
      const x1 = a.x + a.bw, x2 = b.x, mx = (x1 + x2)/2;
      svg += strip(x1, ay, mx, ay) + strip(mx, ay, mx, by) + strip(mx, by, x2, by);
      if(loco) svg += `<text x="${mx}" y="${Math.min(ay,by) - .35}" font-size=".44" font-weight="700" fill="#FFF1C1" text-anchor="middle">${esc(lcName(loco))}</text>`;
    } else {
      // a capo: la tratta esce a destra e rientra a sinistra della fila sotto
      const x1 = a.x + a.bw, x2 = b.x;
      svg += strip(x1, ay, x1 + .8, ay) + `<text x="${x1 + 1}" y="${ay}" font-size=".44" fill="#C9C6BC" dominant-baseline="central">${esc(zTitle(b.box.z))} ↘</text>`;
      svg += strip(x2 - .8, by, x2, by) + `<text x="${x2 - 1}" y="${by}" font-size=".44" fill="#C9C6BC" text-anchor="end" dominant-baseline="central">↗ ${esc(zTitle(a.box.z))}</text>`;
      if(loco) svg += `<text x="${x2 - 1}" y="${by - .6}" font-size=".44" font-weight="700" fill="#FFF1C1" text-anchor="end">${esc(lcName(loco))}</text>`;
    }
  }
  return {svg, vb:`0 0 ${L.tw + 2 + 2*L.M} ${L.th + 1}`};
}
function stationBlocks4(z){ return Object.values(P.bk).filter(b => Z(b) === z).map(b => b.id); }

/* ---------------- collegamento con l'interfaccia React ---------------- */
// il tema della plancia: palette "cabina" (binari grigio-blu, itinerari ambra, occupati rosso segnale)
Object.assign(TEMI.acc, {
  fondo:"none", solco:"#3B4D66", spenta:"#3B4D66", rotta:"#FFB000", occ:"#FF4D2E", res:"#E6E600",
  inchiostro:"#E8EEF6", morto:"#16243A", finestra:"#050B14", cornice:"#2B3D57", testoLibero:"#8A9BB3", targa:"#0A1424"
});
TEMA = TEMI.acc;
const ascoltatori = new Set();
let raf = 0;
function render(){ if(raf) return; raf = requestAnimationFrame(() => { raf = 0; for(const f of ascoltatori) f(); }); }
function renderHead(){ render(); }
function drawClock(){ render(); }
function onPlanLoaded(){ render(); }
let avviato = false;
function oraPlastico(){
  if(!S.clock) return null;
  return new Date((S.clock.t + (S.link === "live" ? (Date.now() - S.clock.at)/1000 * S.clock.div : 0)) * 1000);
}
export const motore = {
  config: CONFIG,
  avvia(){
    if(avviato) return; avviato = true;
    if(CONFIG.forceDemo || params.get("demo") === "1"){ S.demo = true; T = new DemoTransport(); T.start(); }
    else if(location.protocol === "file:"){ S.link = "file"; render(); }
    else { T = new LiveTransport(); T.start(); }
  },
  ascolta(f){ ascoltatori.add(f); return () => ascoltatori.delete(f); },
  lineaSVG(w, h){ if(!P) return null; DIM = { w, h }; return lineSVG(); },
  stato(){
    const titolo = CONFIG.titolo || (P && P.zlevel.length ? zTitle(stationList()[0]?.z) : "");
    if(!P) return { pronto:false, link:S.link, demo:S.demo, power:S.power, ora:oraPlastico(), titolo };
    const treni = Object.values(P.bk).filter(b => occ(b.id));
    return {
      pronto: true, link: S.link, demo: S.demo, power: S.power, ora: oraPlastico(), titolo,
      treni: treni.length, itinerari: highlightRoutes().size, stazioni: stationList().length, locomotive: Object.keys(P.lc).length,
      inLinea: treni.map(b => ({ treno: lcName(b.locid), dove: zTitle(Z(b)) }))
    };
  }
};
