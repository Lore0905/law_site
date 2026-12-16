# Portfolio legale

Richiede Node.js 22.12+ e disco persistente. Eseguire `npm ci` e `npm start`.
Aprire http://127.0.0.1:3000 e http://127.0.0.1:3000/admin/edit.

Al primo avvio viene creato `data/admin-token.txt`. Conservarlo in privato. Per cambiarlo, arrestare il server, spostare il file in un luogo sicuro e riavviare. Il riavvio invalida le sessioni. La sessione dura 8 ore.

## Aggiornamenti

Cliccare su un testo per modificarlo. Per la foto scegliere un file, regolare posizione e zoom, poi applicare. Il ritaglio cambia secondo le dimensioni dello schermo. Il pulsante + aggiunge una competenza. Ogni scheda può mostrare una foto al posto dell’icona. Anteprima nasconde i controlli. Pubblica salva tutte le modifiche. Le bozze restano in memoria fino al ricaricamento della pagina.

Il profilo e i recapiti fanno riferimento alla [scheda dello Studio GTA](https://gtastudio.eu/professionisti/filippo-barbieri/) e alla [Commissione Giovani AIAS](https://www.avvocatisport.it/commissione_giovani.html). Il popup usa il numero e l’email della sezione Contatti. Il nome appare in più punti modificabili separatamente. Aggiornare anche il testo alternativo del ritratto e i contatti.

## Hosting

Usare un singolo processo Node dietro un proxy HTTPS, impostare SECURE_COOKIE=1 e consentire upload fino a 12 MB. HOST e PORT configurano l’ascolto. Servire solo tramite Node, senza esporre la cartella di progetto. DATA_DIR indica il percorso persistente, di default data. Effettuare backup privati di questa directory. Al primo avvio, il server importa la copia pubblica da pages-content se manca site.json. Le immagini caricate in uploads sono accessibili tramite URL già dal caricamento e restano su disco anche dopo la rimozione dalla pagina. Usare solo immagini destinate al pubblico.

## Verifica

Con Chrome installato, `npm test` usa un server temporaneo sulla porta 31892 con dati separati. Font Manrope e Newsreader e icone Lucide sono serviti localmente, licenze in public.

## GitHub Pages

Il workflow `.github/workflows/pages.yml` pubblica la versione statica a ogni push su `main`. È possibile anche avviarlo dalla scheda Actions con **Run workflow** su main. Per la prima attivazione, in [Settings → Pages](https://github.com/Lore0905/law_site/settings/pages) selezionare **Build and deployment → Source → GitHub Actions**. L’indirizzo previsto è https://lore0905.github.io/law_site/.

Pages ospita solo il portfolio pubblico. L’editor e le API richiedono Node.js. Per aggiornare il sito dal computer su cui si trova la cartella data, aprire l’editor locale, premere **Pubblica**, quindi eseguire dalla radice del progetto

```sh
npm run export
npm run build
git add pages-content
git diff --cached --stat
git commit -m "Aggiorna portfolio"
git push origin main
```

Per la prima pubblicazione includere anche il workflow, gli script e le modifiche al codice. La build legge solo `pages-content/` e le risorse pubbliche. Il comando `npm run export` sostituisce questa copia con i contenuti locali e le sole immagini referenziate. Foto e testi inseriti in Git possono restare nella cronologia anche dopo la rimozione. Il token amministrativo non va inserito in GitHub Secrets.

Su un nuovo computer, prima del primo avvio, per riprendere la versione esportata si può copiare `pages-content` in una cartella `data` **solo se questa è assente**. Il server genera un nuovo token. Per verificare la versione statica con Chrome eseguire `npm run test:pages`.
