# Come ridurre le attese dei thread su dev-vps

Proposta del 28 dicembre 2026 · Orari di Roma · Nessuna modifica alla macchina.

Chi avvia un test vuole sapere presto se la modifica funziona. Il tempo perso
comprende la preparazione della copia di lavoro, la coda, l'esecuzione e i
tentativi da ripetere. **Terrei i due posti attuali e partirei dai test che
falliscono prima di poter verificare il codice.** Misurerei il tempo fino al
primo risultato valido, compresi i tentativi falliti.

| Priorità | Intervento | Dove |
| --- | --- | --- |
| Subito | Misurare le attese (1, 8), preparare le dipendenze (6) e correggere i comandi che saltano la coda (2) | Macchina e progetto |
| Poi | Provare meno processi per test (3) e verifiche mirate (5) | Progetto |
| Solo dopo una prova | Copiare la cache (4), intervenire su disco e processi residui (7) | Macchina e progetto |

La macchina è passata da 12 a 16 CPU virtuali la sera del 20 dicembre.
Nella stessa settimana sono cambiati la coda e i controlli al commit. Il 21
si sono verificati quattro commit falliti per timeout dei test. Da quel
pomeriggio il controllo al commit verifica i file preparati e lascia i test
alla verifica completa. Manterrei questa divisione. Il confronto fra giorni
diversi non permette di isolare il beneficio di ciascuna modifica.

## 1. Tenere due posti e controllare le attese lunghe

Con la [prima coda](https://github.com/LeonardoTrapani/dotfiles/pull/39)
un comando è partito dopo **5.766 secondi**. Un altro risultava ancora in
attesa dopo **7.940 secondi**. Nei messaggi di avvio e nei log conservati
compaiono 66 durate diverse sopra i dieci minuti. Lo stesso log è stato
letto più volte. Contare ogni durata una sola volta evita i duplicati ma
accorpa anche lavori distinti con durata identica. Manca il totale degli
avvii, quindi non si può stimare la percentuale di attese lunghe.

Dal [25 dicembre alle 17.30](https://github.com/LeonardoTrapani/dotfiles/pull/51)
la coda serve i progetti abilitati in ordine di arrivo. Con due posti può
arrivare a quattro lavori se ci sono CPU e memoria libere. Con tre potrebbe
arrivare a sei. In una prova isolata con un posto, tre comandi innocui
(`sleep 3`, `sleep 0.1`, `sleep 0.2`, avviati a 300 ms di distanza)
sono partiti in ordine, con attese registrate di 0, 5 e 5 secondi.

Il 28, fra le 10.55 e le 11.29, **15 lavori su 28** hanno aspettato almeno
un secondo. Mediana su tutti i lavori 1 s, massimo 40 s, nessuno oltre
dieci minuti. Quattro hanno usato i posti aggiuntivi. È un campione breve
di build e test senza un controllo completo del repository.

**Decisione.** Provare tre posti solo se le attese lunghe si ripetono con
risorse libere. Ripetere la stessa serie di lavori con due e tre posti,
alternando l'ordine. Tornare a due se il tempo fino al risultato peggiora,
se i comandi brevi rallentano o se aumentano i timeout.

## 2. Far passare i lavori pesanti dalla coda

Nei comandi del 21 e del 22 compare la directory degli eseguibili locali
prima del programma che gestisce la coda. La presenza di quel percorso
da sola non dimostra che un processo fosse fuori coda. Ho quindi riprodotto
il caso con un finto `vp` che stampa `HEAVY_SLOT` in un repository di prova
abilitato, con configurazione e registro separati.

| Invocazione | Posto osservato |
| --- | --- |
| `vp check` | 0 |
| `node_modules/.bin/vp check` | Nessuno |
| `PATH="$PWD/node_modules/.bin:$PATH" vp check` | Nessuno |
| `heavy node_modules/.bin/vp check` | 0 |
| `vp test run demo.test.ts` | Nessuno, come previsto per un solo file |

**Decisione.** Correggere gli esempi e i comandi di avvio che cambiano
l'ordine degli eseguibili. Usare il nome semplice o `heavy` esplicito quando
serve un percorso preciso. Verificare che ogni lavoro pesante abbia una sola
registrazione anche se avvia altri comandi. Lasciare liberi i test mirati,
i processi in osservazione continua e i progetti che non hanno aderito.

## 3. Limitare i processi dentro ciascun lavoro solo sotto carico

Il 28 alle 10.57 due parti della stessa suite hanno impiegato 89 e 92 s,
di cui circa 72 s in parallelo. Hanno consumato 545 e 504 secondi di CPU,
pari in media a 6,1 e 5,5 core durante le rispettive esecuzioni. Due posti
occupati possono quindi impegnare gran parte della macchina. Entrambe le
esecuzioni sono fallite. Questi dati misurano il costo, non la causa degli
errori.

**Decisione.** Confrontare 8 e 4 processi per suite nei test che oggi ne
consentono 8, prima con una suite e poi con due contemporanee. Lasciare
intatti i limiti già inferiori. Adottare il limite ridotto sotto carico solo
se entrambe le suite terminano prima nel complesso, con gli stessi test
eseguiti e senza nuovi errori. Mantenere invariato il caso isolato.

## 4. Provare una copia indipendente della cache

Una nuova copia di lavoro installa le dipendenze senza ripristinare la
cache di Vite+. Copiarla costa tempo e spazio. Alcune attività possono
perdere i risultati quando cambia il percorso, come descritto nella
[segnalazione già aperta su vite-task](https://github.com/voidzero-dev/vite-task/issues/790).

**Prova isolata con Vite+ 1.11.1.** Due directory Git temporanee con gli
stessi file, copie separate del programma e dipendenze collegate alla stessa
installazione. Due attività con rilevamento automatico degli input e nessun
file prodotto, `cat demo.js` e `vp check --quiet`.

| Passo | Risultati riusati |
| --- | --- |
| Primo avvio in A | 0 su 2 |
| Secondo avvio in A | 2 su 2 |
| Primo avvio in B dopo la copia di `node_modules/.vite/task-cache` da A a riposo | 2 su 2 |
| In B dopo la modifica del valore esportato da `demo.js` | 0 su 2 |

**Decisione.** Provare sul progetto reale dopo l'installazione, con la stessa
revisione, dipendenze e strumenti. Usare una copia locale fidata e separata
per ogni directory. Evitare scritture concorrenti sullo stesso database.
Confrontare il primo controllo con e senza ripristino includendo il costo
della copia. Scartare la proposta se non si guadagna tempo o se una modifica
a sorgenti, configurazione o dipendenze restituisce un risultato obsoleto.

## 5. Verificare il pacchetto modificato e chi lo usa

Il controllo principale copre ancora circa 3.600 file. In 12 risultati
locali riusciti il tempo riportato dall'analizzatore è stato **354 s di
mediana e 493,3 s al massimo**, esclusa la coda. Il 22 una singola modifica
ha richiesto 353,9 s di analisi anche con 14 attività su 15 recuperate
dalla cache. La percentuale di risultati riusati può nascondere il costo
dell'unica attività rimasta.

Ho provato due pacchetti TypeScript. Una libreria esportava il numero
`1`. L'applicazione lo assegnava a una variabile di tipo `number`.
Il controllo iniziale passava. Sostituendo il numero con una stringa,
`tsrs --noEmit` sulla sola libreria passava ancora. Sull'applicazione
invariata e sull'intero progetto segnalava correttamente `TS2322`.

**Decisione.** Durante lo sviluppo controllare anche i pacchetti che
dipendono direttamente o indirettamente da quello modificato. Usare il
controllo completo quando cambiano configurazioni comuni, dipendenze,
generatori o quando l'impatto è incerto. Mantenerlo sempre prima
dell'integrazione. Confrontare tempi ed errori su modifiche locali e
trasversali. Un errore perso invalida il percorso rapido.

## 6. Preparare le dipendenze prima dei test e misurare l'avvio

Il 28, entro le 11.29, **7 dei 9 comandi di test** registrati hanno restituito un errore.
In almeno due avvii mancavano moduli interni compilati. Nei log ci sono
anche un clic scaduto dopo tre secondi e un risultato diverso dall'atteso.
Attribuire tutti i fallimenti alla CPU porterebbe a scegliere il rimedio
sbagliato.

**Decisione.** Riutilizzare la preparazione già prevista dalla suite
completa (`vp run test:prepare`) per i test mirati che dipendono da file
generati. Partire da una copia pulita, confrontare lo stesso test prima
e dopo la preparazione e ripeterlo a cache calda. Verificare anche la
rigenerazione dopo una modifica. Accettare solo se spariscono gli errori
di importazione e si riduce il tempo totale, preparazione inclusa.

Il 23 due preparazioni di T3 si sono sovrapposte dalle 13.38 alle 14.14.
Sono durate **36 min 41 s e 36 min 21 s**. Nei quattro campioni fra le
13.40 e le 14.10 la CPU era libera per il 76–83%. I dati disponibili
non distinguono attesa di un blocco, rete e installazione.

**Decisione.** Cronometrare separatamente creazione della copia, attese,
installazione e generazione. Provare un avvio singolo e due simultanei.
Intervenire solo sulla fase che riproduce il ritardo, controllando che la
somma dei tempi spieghi la durata vista dall'utente.

## 7. Distinguere spazio occupato, attese del disco e processi residui

Dal 21 al 27 dicembre, su 1.001 campioni a dieci minuti, 184 superavano
un carico a un minuto di 16. In 79 di questi la CPU era occupata meno del
50% nell'intervallo. In 73 dei 1.001 intervalli l'attesa di I/O superava
il 10%. Le finestre temporali sono diverse. Un picco di carico da solo
non identifica la risorsa che ha rallentato un comando.

Il 28 il disco era all'84%, con 78 GiB liberi. [L'inventario](../../bin/.local/bin/leftovers)
ha trovato 87 copie con dipendenze installate e senza attività Git recente
secondo il criterio dei tre giorni. Questo non dice quanto spazio sia
recuperabile né se le copie abbiano modifiche non salvate.

**Decisione.** Confrontare la latenza del disco durante le preparazioni
lente e veloci. Misurare lo spazio effettivamente liberabile tenendo conto
dei file condivisi. Prima di proporre rimozioni verificare processi attivi,
modifiche locali e commit non inviati. Nessuna cancellazione automatica.

Terrei la [pulizia oraria](../../bin/.local/bin/testcontainers-reap).
Dal 21 al 28 alle 10.30 risultano 180 esecuzioni concluse e tre rimozioni
registrate. Al controllo non rimanevano container attivi con l'etichetta
Testcontainers. I database avviati manualmente richiedono una verifica
separata del proprietario e dell'uso.

## 8. Misurare il tempo fino al primo risultato valido

I [registri della coda](../../bin/.local/bin/heavy) del 28 riportano
163 secondi totali di attesa e 1.232 di esecuzione. Sono somme di lavori
anche simultanei. Sommarle come minuti persi dall'utente conterebbe due
volte gli intervalli sovrapposti. Il registro dei lavori conclusi non
vede chi abbandona la coda prima di partire.

**Decisione.** Per ciascuna prova misurare dal primo avvio al risultato
valido sullo stesso codice. Registrare separatamente coda, avvio,
esecuzione, tentativi e annullamenti. Confrontare una modifica alla volta
con la stessa revisione, gli stessi test, lo stesso numero di lavori e
cache iniziale equivalente. Separare esecuzioni a freddo e a caldo.
Riportare numerosità, mediana, massimo, attese oltre dieci minuti ed
errori. Conservare solo aggregati fuori dalla macchina.

### Come verificare le misure

Questi due campioni ordinati permettono di ricalcolare le mediane anche
dopo la rotazione dei registri. Le virgole nella seconda riga indicano i
decimali. I due gruppi provengono da periodi e lavori diversi.

| Campione | Secondi |
| --- | --- |
| Attese del 28, 28 lavori | 13 volte 0 · 5 volte 1 · 2 · 6 · 8 · 10 · 10 · 14 · 17 · 17 · 34 · 40 |
| Analisi complete del 21–25, 12 esecuzioni | 186,0 · 264,8 · 267,6 · 273,5 · 288,2 · 353,9 · 354,1 · 393,1 · 393,6 · 394,1 · 464,3 · 493,3 |

| Fonte locale | Metodo |
| --- | --- |
| Registro di `heavy` | Filtrare gli avvii del 28 prima delle 11.29. Le colonne 2–6 contengono attesa, durata, secondi CPU, esito e posto. I due posti aggiuntivi hanno indice 2 e 3. |
| Vecchi log | Separare i messaggi di partenza dopo un'attesa dai messaggi di attesa ancora in corso. Questi ultimi danno soltanto un limite inferiore. |
| T3 e Vite+ | Usare inizio e fine della preparazione per thread. Per i controlli completi leggere la durata finale dell'analizzatore una volta per esecuzione locale. Escludere copie di log, controlli parziali e risultati della verifica remota. |
| `sar -q`, `sar -u`, `sar -r` | Abbinare giorno e orario. Usare `ldavg-1` per il carico e sommare utente, nice e sistema per la CPU occupata. Separare I/O, tempo sottratto dall'host e memoria disponibile. |
| `df -h /`, `leftovers 3`, Docker e registro del servizio | Distinguere fotografie dello stato attuale e conteggi storici. Contare le esecuzioni concluse e le righe di rimozione separatamente. |

Le misure sono una fotografia del periodo. I registri locali scadono e
i risultati delle prove isolate non stimano il guadagno sul progetto reale.
