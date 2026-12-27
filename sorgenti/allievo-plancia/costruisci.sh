#!/bin/bash
# Costruisce la plancia ALLIEVO MACCHINISTA:
#   1. impacchetta l'app React in un solo file (script della skill web-artifacts-builder);
#   2. mette in cima le regolazioni leggibili di configurazione.html;
#   3. scrive web/allievo-plancia.html e demo/allievo-plancia-demo.html (con forceDemo: true).
# Uso, dalla cartella sorgenti/allievo-plancia:  bash costruisci.sh
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || pnpm install
bash ../../.claude/skills/web-artifacts-builder/scripts/bundle-artifact.sh
node - <<'JS'
const fs = require("fs");
const pacchetto = fs.readFileSync("bundle.html", "utf8");
const cfg = fs.readFileSync("configurazione.html", "utf8");
// le regolazioni vanno prima del programma, che le legge all'avvio
const i = pacchetto.indexOf("<script");
if (i < 0) throw new Error("bundle.html senza <script>");
const pagina = pacchetto.slice(0, i) + "\n" + cfg + pacchetto.slice(i);
const demo = pagina.replace("forceDemo: false                   // /*FORCE_DEMO*/", "forceDemo: true");
if (demo === pagina) throw new Error("segnaposto FORCE_DEMO non trovato in configurazione.html");
fs.writeFileSync("../../web/allievo-plancia.html", pagina);
fs.writeFileSync("../../demo/allievo-plancia-demo.html", demo);
console.log("Scritti web/allievo-plancia.html e demo/allievo-plancia-demo.html");
JS
