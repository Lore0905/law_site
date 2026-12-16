# Portfolio legale

Richiede Node.js 22.12+ e disco persistente. Eseguire `npm ci` e `npm start`.
Aprire http://127.0.0.1:3000 e http://127.0.0.1:3000/admin/edit.

Al primo avvio viene creato `data/admin-token.txt`. Conservarlo in privato. Per cambiarlo, arrestare il server, spostare il file in un luogo sicuro e riavviare. Il riavvio invalida le sessioni. La sessione dura 8 ore.

## Aggiornamenti

Cliccare su un testo per modificarlo. Per la foto scegliere un file, regolare posizione e zoom, poi applicare. Il ritaglio cambia secondo le dimensioni dello schermo. Il pulsante + aggiunge una competenza. Ogni scheda può mostrare una foto al posto dell’icona. Anteprima nasconde i controlli. Pubblica salva tutte le modifiche. Le bozze restano in memoria fino al ricaricamento della pagina.

I dati iniziali e il ritratto sono dimostrativi. Sostituirli prima di rendere pubblico il sito. Il nome appare in più punti modificabili separatamente. Aggiornare anche il testo alternativo del ritratto e i contatti.

## Hosting

Usare un singolo processo Node dietro un proxy HTTPS, impostare SECURE_COOKIE=1 e consentire upload fino a 12 MB. HOST e PORT configurano l’ascolto. Servire solo tramite Node, senza esporre la cartella di progetto. DATA_DIR indica il percorso persistente, di default data. Effettuare backup privati di questa directory. Il file site.json viene creato alla prima pubblicazione. Le immagini caricate in uploads sono accessibili tramite URL già dal caricamento e restano su disco anche dopo la rimozione dalla pagina. Usare solo immagini destinate al pubblico.

## Verifica

Con Chrome installato, `npm test` usa un server temporaneo sulla porta 31892 con dati separati. Font Manrope e Newsreader e icone Lucide sono serviti localmente, licenze in public.
