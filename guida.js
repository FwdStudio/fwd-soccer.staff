(()=>{
function view(){
 App.mark('guida');const m=$('#main');
 m.innerHTML=`<h2 style="margin-top:0;color:var(--ink)">Guida all'utilizzo</h2>
 <div class="card"><h2>1. Impostare i giorni di allenamento</h2>
 <p>Vai in Opzioni (Impostazioni) → Giorni di allenamento e spunta i giorni in cui alleni, per esempio martedì e giovedì. Si impostano una volta sola e valgono per tutte le stagioni, per tutto l'anno.</p>
 <p>Se una settimana ha più sedute dei giorni fissi, l'app aggiunge giorni in automatico: prima il giorno subito prima del primo giorno fisso, poi il giorno subito dopo l'ultimo, poi gli altri giorni in ordine. Se ne ha di meno, usa solo i primi giorni fissi. Non serve reimportare la stagione: cambi i giorni e il piano si aggiorna da solo.</p></div>
 <div class="card"><h2>Riepilogo in Home</h2>
 <p>Nella Home, sotto al prossimo impegno, trovi il Riepilogo: le presenze medie per seduta (presenti su giocatori in rosa, in percentuale), la stessa media sulle ultime 4 settimane, i 3 giocatori con più presenze, i 3 con meno presenze, e quanti giocatori hai in rosa con quanti indisponibili.</p>
 <p>I numeri vengono dalle presenze che segni in fondo a ogni seduta e dalla Rosa: le partite non contano nelle medie. Se non hai ancora segnato presenze, il Riepilogo te lo dice e si riempie da solo man mano. Tocca la riga Rosa per aprire la scheda Rosa.</p></div>
 <div class="card"><h2>2. Caricare una stagione</h2>
 <p>Vai in Stagioni e usa Importa da file: scegli un file .json di stagione (formato 1). Scegli la data di inizio e tocca Crea stagione. Oppure, se la stagione è già in libreria, tocca Aggiungi accanto al suo nome.</p>
 <p>Puoi caricare una sola stagione alla volta: se ne carichi un'altra, l'app ti chiede se sostituire quella presente. Sostituire la stagione elimina solo la stagione dal telefono: rosa, carico, esercizi e test non vengono cancellati.</p>
 <p><b>La mia libreria:</b> le stagioni importate da file restano salvate in libreria, nella scheda Stagioni. Puoi ricaricarle quando vuoi, anche dopo averne attivata un'altra, senza reimportare il file.</p>
 <p>Con Pause puoi saltare una settimana (il piano slitta in avanti); con + Allenamento extra aggiungi una seduta in una data a scelta.</p></div>
 <div class="card"><h2>3. Leggere Piano e Seduta</h2>
 <p>In Piano trovi le settimane divise per blocco, con la prossima seduta in alto. Tocca una seduta per aprirla: vedi il principio del blocco, gli esercizi con i minuti, la descrizione, le regole, il RPE atteso e il disegno quando c'è. In fondo alla seduta segni le presenze.</p></div>
 <div class="card"><h2>4. Stampare una seduta</h2>
 <p>Apri una seduta e tocca PDF compatto oppure PDF completo.</p>
 <p><b>Compatto:</b> solo i titoli degli esercizi con i minuti, uno per riga.</p>
 <p><b>Completo:</b> per ogni esercizio descrizione, spazio, giocatori, RPE atteso, regole, obiettivo da osservare e disegno quando c'è.</p>
 <p>Si scarica un file PDF: da lì usa Stampa o Condividi del telefono.</p></div>
 <div class="card"><h2>5. Carico RPE e Test</h2>
 <p><b>Carico:</b> dopo ogni seduta registra i voti RPE (da 1 a 10) per giocatore, oppure il RPE medio della squadra. L'app calcola le UA (RPE × minuti) e le confronta con le fasce di riferimento per quel tipo di giorno (MD-4, MD-2, partita, ecc.).</p>
 <p>Nelle sedute della stagione il campo RPE atteso arriva già compilato, come media degli esercizi pesata sui minuti: puoi cambiarlo prima di salvare.</p>
 <p><b>Test:</b> sprint 20 m, slalom e Cooper 12 minuti. Inserisci i risultati per giocatore: l'app confronta le prove e propone il voto di velocità o resistenza da usare in Formazioni.</p></div>
 <div class="card"><h2>6. Formazioni</h2>
 <p>Parte dalla Rosa e dai voti che dai ai giocatori e propone l'undici migliore per il modulo scelto. Ha tre schede: Campo, Voti e Pesi.</p>
 <p><b>1) Voti:</b> tocca un giocatore e dai i voti da 1 a 10. I portieri (ruolo Portiere in Rosa) hanno anche Parate, Uscite e presa, Gioco coi piedi. Per gli altri, Visione di gioco e Gioco aereo sono facoltativi: se vuoti non contano. Gli altri voti lasciati vuoti valgono 5.</p>
 <p><b>2) Campo:</b> scegli il modulo (4-2-3-1, 4-3-3, 4-4-2, 4-3-1-2, 3-5-2, 3-4-3). Sul campo vedi per ogni giocatore il ruolo e il punteggio in quel ruolo: il colore va dal rosso (basso) al verde (alto). Sotto trovi totale, media e punto debole. I mancini vanno a sinistra quando due o più giocatori hanno lo stesso ruolo sulla stessa linea.</p>
 <p><b>Confronto moduli:</b> mostra il totale di ogni modulo; la stella indica il migliore. Tocca una riga per vederlo in campo.</p>
 <p><b>Disponibili:</b> tocca un nome per segnarlo indisponibile o di nuovo disponibile: cambia anche in Rosa. La formazione si ricalcola e il cerchio arancione mostra chi ha cambiato ruolo o è entrato. Servono almeno 11 disponibili.</p>
 <p><b>3) Pesi:</b> decidono quanto conta ogni voto in ogni ruolo. Non serve che facciano 100. Con Ripristina pesi base torni ai valori iniziali.</p>
 <p>Se hai dati di Formazioni in Fwd Coach, nella scheda Voti compare il pulsante per importare voti e pesi. La proposta è un aiuto: l'ultima parola è tua.</p></div>
 <div class="card"><h2>Spostare o annullare una seduta</h2>
 <p>Dal Piano apri la seduta: con Cambia data la sposti, con Annulla seduta la togli da calendario e statistiche. La puoi ripristinare quando vuoi, con le presenze e gli RPE già segnati.</p></div>
 <div class="card"><h2>Scheda giocatore e minutaggio</h2>
 <p>In Rosa tocca un giocatore per vedere presenze, minuti e valutazioni; da lì puoi modificarlo. I minuti si segnano nella partita, dal Calendario, con il pulsante Minutaggio, dopo aver segnato i convocati.</p></div>
 <div class="card"><h2>7. Le altre sezioni</h2>
 <p><b>Rosa:</b> giocatori, numeri e presenze.</p>
 <p><b>Lavagna:</b> disegna schemi ed esercizi sul campo.</p>
 <p><b>Calendario:</b> sedute e partite viste sul mese.</p>
 <p><b>Esercizi:</b> l'archivio degli esercizi, anche con disegno; quelli di una stagione importata entrano qui in automatico.</p></div>
 <div class="card"><h2>8. Backup e ripristino</h2>
 <p>Vai in Opzioni → Esporta backup e salva il file: contiene stagioni, rosa, carico, esercizi e tutto il resto. Fallo ogni tanto: Safari può cancellare i dati del sito. Per ripristinare usa Importa da file oppure incolla il testo del backup.</p></div>
 <div class="card"><h2>9. Domande frequenti</h2>
 <p><b>Perché una settimana non si vede?</b> Controlla le Pause: una settimana in pausa salta e il piano slitta. Controlla anche i giorni in Opzioni: serve almeno un giorno spuntato.</p>
 <p><b>Come cambio i giorni di allenamento?</b> In Opzioni → Giorni di allenamento. Il piano si aggiorna da solo, senza reimportare la stagione.</p>
 <p><b>Cosa succede se sostituisco la stagione?</b> La vecchia stagione viene eliminata dal telefono e la nuova diventa quella attiva. Rosa, carico, esercizi e test restano. Se la vecchia era stata importata da file, resta in "La mia libreria" e la puoi ricaricare quando vuoi.</p>
 <p><b>Ho aggiornato l'app ma vedo la versione vecchia?</b> Chiudi l'app e riaprila: dopo un aggiornamento il telefono deve scaricare i file nuovi.</p>
 <p><b>Non ho connessione, posso caricare una stagione?</b> Sì: importa un file stagione dal telefono oppure aggiungi una stagione già salvata in libreria.</p></div>`;
}
App.reg({id:'guida',label:'Guida',icon:'📖',show:view});
})();
