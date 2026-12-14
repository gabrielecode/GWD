export interface LocalPageSection {
  h2: string;
  paragraphs: string[];
}

export interface LocalPageFaq {
  q: string;
  a: string;
}

export interface LocalPage {
  slug: string;
  city: string;
  service: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  sections: LocalPageSection[];
  areas: string[];
  sectors: string[];
  faqs: LocalPageFaq[];
  related: string[];
}

export const LOCAL_PAGES: LocalPage[] = [
  /* ------------------------------------------------------------------ */
  /* 1. SITI WEB LUGANO                                                  */
  /* ------------------------------------------------------------------ */
  {
    slug: "siti-web-lugano",
    city: "lugano",
    service: "siti-web",
    h1: "Creazione Siti Web a Lugano",
    title: "Creazione Siti Web a Lugano | Kreativalab",
    description:
      "Creazione e realizzazione siti web a Lugano per PMI, studi professionali e ristoranti: veloci, in 4 lingue e pronti per la SEO locale. Preventivo gratuito.",
    intro:
      "Kreativalab realizza siti web per le attività di Lugano e dintorni: studi fiduciari, ristoranti, hotel, negozi, professionisti e aziende tech. Costruiamo siti veloci, chiari da usare su smartphone e già predisposti per farsi trovare su Google e su Google Maps. Lavoriamo da Lugano, in italiano, tedesco, francese e inglese, perché a Lugano i clienti arrivano da tutta la Svizzera e dall'estero.",
    sections: [
      {
        h2: "Creazione siti web a Lugano: cosa facciamo concretamente",
        paragraphs: [
          "Progettiamo e sviluppiamo siti vetrina, siti con prenotazioni e piccoli portali per aziende e professionisti. Ogni progetto parte da una domanda semplice: che cosa deve fare il sito per la tua attività? Raccogliere richieste di preventivo, far prenotare un tavolo, presentare uno studio, vendere un servizio. Il sito viene disegnato attorno a quell'obiettivo, non attorno a un modello generico.",
          "Ci occupiamo di tutto il percorso: struttura delle pagine, testi, grafica, sviluppo, collegamento a Google Business Profile, strumenti di misurazione e pubblicazione. Hai un unico referente e non devi coordinare più fornitori. Se hai già un sito, possiamo rifarlo o migliorarlo senza perdere il posizionamento che hai conquistato.",
        ],
      },
      {
        h2: "Perché a Lugano serve un sito pensato per la ricerca locale",
        paragraphs: [
          "Lugano è una piazza molto competitiva: il settore finanziario e fiduciario, il turismo, la ristorazione e i servizi alle imprese convivono in pochi chilometri quadrati. Chi cerca «studio fiduciario Lugano», «ristorante centro Lugano» o «web agency Lugano» confronta in pochi secondi le prime schede e i primi siti. Se il tuo sito è lento, confuso o non indica chiaramente dove operi, la visita finisce prima di cominciare.",
          "Per questo ogni sito che realizziamo ha pagine dedicate ai servizi e alle zone in cui lavori, titoli e descrizioni scritti con le parole che i clienti usano davvero, dati strutturati per i motori di ricerca e informazioni di contatto coerenti con la tua scheda Google. Sono i segnali che aiutano Google a collegare la tua attività a Lugano.",
        ],
      },
      {
        h2: "Cosa include un sito realizzato da Kreativalab",
        paragraphs: [
          "Il sito è pensato prima di tutto per lo smartphone, con tempi di caricamento ridotti al minimo e un'impostazione accessibile. Puntiamo a ottenere buoni valori nei Core Web Vitals, perché la velocità incide sia sull'esperienza di chi visita sia sul posizionamento.",
          "Includiamo struttura SEO di base (titoli, descrizioni, URL puliti, sitemap), dati strutturati per attività locale, moduli di contatto funzionanti, pulsanti per chiamare o scrivere con un tocco, gestione della privacy e dei cookie secondo le regole svizzere, e la possibilità di avere il sito in più lingue. Dominio, hosting svizzero e codice sorgente restano di proprietà della tua azienda.",
        ],
      },
      {
        h2: "Come lavoriamo: dalla prima chiamata alla pubblicazione",
        paragraphs: [
          "Si parte da una call conoscitiva di circa 20 minuti, in cui capiamo la tua attività, i clienti che vuoi raggiungere e i concorrenti con cui ti confronti. Segue una proposta con fasi e costi definiti: sai in anticipo che cosa riceverai. In media un sito aziendale strutturato richiede da tre a cinque settimane, dall'allineamento iniziale al collaudo finale.",
          "Durante lo sviluppo vedi il lavoro avanzare e puoi correggere la rotta prima della pubblicazione. Dopo il rilascio restiamo disponibili per manutenzione, aggiornamenti e per far crescere il sito con nuove pagine, sempre con la stessa logica locale.",
        ],
      },
      {
        h2: "Dopo la pubblicazione: farsi trovare a Lugano",
        paragraphs: [
          "Un sito nuovo da solo non basta. Per emergere a Lugano conviene curare la scheda Google Business Profile, raccogliere recensioni autentiche, tenere allineati nome, telefono e zona di servizio su tutte le directory e pubblicare contenuti utili per chi cerca nella tua zona. Possiamo seguire anche questa parte con il nostro servizio di SEO locale.",
          "Se vuoi capire da dove partire, ti mostriamo come appare oggi la tua attività nelle ricerche locali e quali sono le tre o quattro azioni che portano più risultati nel breve periodo.",
        ],
      },
    ],
    areas: [
      "Lugano Centro",
      "Paradiso",
      "Cassarate",
      "Castagnola",
      "Molino Nuovo",
      "Besso",
      "Viganello",
      "Pregassona",
      "Breganzona",
      "Massagno",
      "Savosa",
      "Porza",
      "Comano",
      "Cadro",
      "Lamone",
      "Manno",
    ],
    sectors: [
      "Studi fiduciari e consulenti",
      "Ristoranti e bar",
      "Hotel e boutique hotel",
      "Studi medici e dentistici",
      "Negozi e boutique",
      "Aziende tech e startup",
      "Parrucchieri e centri estetici",
      "Studi legali e di architettura",
    ],
    faqs: [
      {
        q: "Quanto costa creare un sito web a Lugano?",
        a: "Dipende da numero di pagine, lingue, funzioni (prenotazioni, area clienti, shop) e dai testi da produrre. Dopo una call di 20 minuti ricevi un preventivo a fasi fisse, senza costi nascosti, così puoi decidere con tutte le informazioni.",
      },
      {
        q: "In quanto tempo viene consegnato il sito?",
        a: "Un sito aziendale strutturato richiede in media da tre a cinque settimane, dal primo allineamento al collaudo. Un sito molto semplice può essere pronto prima, un progetto con molte funzioni può richiedere più tempo.",
      },
      {
        q: "Il sito può essere in italiano, tedesco, francese e inglese?",
        a: "Sì. A Lugano molti clienti sono internazionali, per questo costruiamo siti multilingua con pagine e metadati per ogni lingua, in modo che ciascuna versione possa essere trovata nelle ricerche della propria lingua.",
      },
      {
        q: "Dominio, hosting e codice restano miei?",
        a: "Sì. Dominio, hosting svizzero e codice sorgente restano di proprietà della tua azienda. Non ti vincoliamo a noi: puoi spostare il sito quando vuoi.",
      },
      {
        q: "Il sito apparirà su Google Maps?",
        a: "Il sito da solo non genera la scheda su Google Maps, ma lo prepariamo per collegarsi alla tua scheda Google Business Profile con dati coerenti. Se non hai ancora la scheda, ti aiutiamo a crearla e ottimizzarla.",
      },
      {
        q: "Posso aggiornare il sito da solo dopo la consegna?",
        a: "Progettiamo i contenuti in modo ordinato, così le modifiche più comuni sono semplici. Per aggiornamenti più complessi, manutenzione e nuove pagine puoi contare su di noi.",
      },
    ],
    related: [
      "/servizi/seo-locale",
      "/servizi/lugano",
      "/servizi/ecommerce-lugano",
      "/servizi/software-su-misura",
      "/contatti",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 2. SITI WEB BELLINZONA                                              */
  /* ------------------------------------------------------------------ */
  {
    slug: "siti-web-bellinzona",
    city: "bellinzona",
    service: "siti-web",
    h1: "Creazione Siti Web a Bellinzona",
    title: "Creazione Siti Web a Bellinzona | Kreativalab",
    description:
      "Siti web a Bellinzona e nel Bellinzonese per imprese edili, studi medici, commercianti e fornitori: veloci, chiari e ottimizzati per la ricerca locale.",
    intro:
      "A Bellinzona e nel Bellinzonese lavorano imprese edili, artigiani, studi medici, commercianti e fornitori che servono sia i privati sia l'amministrazione cantonale. Kreativalab crea siti web che presentano con chiarezza che cosa fai e dove operi, e che trasformano le ricerche locali in richieste di contatto concrete. Lavoriamo da Lugano e seguiamo i clienti di tutto il Sopraceneri.",
    sections: [
      {
        h2: "Siti web per le attività di Bellinzona e del Bellinzonese",
        paragraphs: [
          "Bellinzona è il capoluogo del cantone e il centro di un territorio che comprende Giubiasco, Monte Carasso, Sementina, Arbedo-Castione, Camorino e la Riviera. Qui molte attività lavorano su un raggio di pochi chilometri: chi cerca un idraulico, un architetto, un dentista o un fornitore lo cerca vicino a casa o al cantiere, e sceglie in fretta.",
          "Realizziamo siti che dicono subito tre cose: che servizio offri, in quali comuni lavori e come ti si contatta. Aggiungiamo pagine dedicate alle principali zone servite, così la tua attività viene collegata alle ricerche del posto e non solo a quelle generiche.",
        ],
      },
      {
        h2: "Perché un sito veloce e chiaro conta per chi lavora in Ticino",
        paragraphs: [
          "Molte ricerche locali avvengono da smartphone, spesso mentre si è fuori casa o in cantiere. Un sito che carica lentamente o che nasconde il numero di telefono fa perdere richieste. Per questo curiamo la velocità, la leggibilità e i pulsanti di contatto diretto: chiama, scrivi, richiedi un preventivo.",
          "Per le imprese che partecipano a gare o lavorano con enti e studi professionali, un sito ordinato comunica affidabilità. Presentiamo certificazioni, ambiti di intervento, lavori realizzati e referenze in modo semplice da consultare, senza promesse non verificabili.",
        ],
      },
      {
        h2: "Cosa è incluso nel progetto",
        paragraphs: [
          "Struttura delle pagine, testi orientati alla ricerca locale, grafica, sviluppo, moduli di contatto, dati strutturati per attività locale, sitemap, impostazioni di privacy e cookie e collegamento alla tua scheda Google Business Profile. Il sito è predisposto per più lingue, utile se lavori con clienti d'oltre Gottardo o con frontalieri.",
          "Dominio, hosting svizzero e codice sorgente restano tuoi. Ricevi un preventivo a fasi definite e sai in anticipo che cosa verrà consegnato e in quali tempi.",
        ],
      },
      {
        h2: "Come lavoriamo con le imprese del Sopraceneri",
        paragraphs: [
          "Possiamo incontrarci per una call o per un confronto a distanza: lavoriamo senza sede fisica e questo ci permette di seguire con la stessa cura clienti a Bellinzona, Locarno o Lugano. Partiamo dalla tua attività, dai lavori che vuoi acquisire e dal tipo di cliente che vuoi raggiungere.",
          "Durante lo sviluppo condividiamo gli avanzamenti, raccogliamo il materiale (foto dei lavori, descrizioni, recensioni) e prepariamo i testi. In media un sito aziendale richiede da tre a cinque settimane.",
        ],
      },
      {
        h2: "Farsi trovare a Bellinzona dopo la pubblicazione",
        paragraphs: [
          "La visibilità locale passa dalla scheda Google Business Profile, dalle recensioni e dalla coerenza dei dati di contatto in tutte le directory. Possiamo ottimizzare la scheda per Bellinzona, Giubiasco e il resto del comprensorio e impostare un piccolo calendario di contenuti utili.",
          "Se vuoi, partiamo da un controllo gratuito di come appare oggi la tua attività nelle ricerche locali e ti indichiamo le priorità.",
        ],
      },
    ],
    areas: [
      "Bellinzona Centro",
      "Giubiasco",
      "Monte Carasso",
      "Sementina",
      "Arbedo-Castione",
      "Camorino",
      "Gudo",
      "Pianezzo",
      "Claro",
      "Riviera",
    ],
    sectors: [
      "Imprese edili e artigiani",
      "Studi medici e terapisti",
      "Commercianti e negozi",
      "Fornitori e aziende B2B",
      "Studi di architettura e ingegneria",
      "Ristoranti e grotti",
      "Associazioni ed enti",
      "Professionisti e consulenti",
    ],
    faqs: [
      {
        q: "Lavorate anche con attività di Bellinzona pur non avendo una sede lì?",
        a: "Sì. Lavoriamo da Lugano e senza sede fisica aperta al pubblico, e seguiamo clienti in tutto il Ticino con call, scambio di materiali a distanza e, quando serve, incontri sul posto.",
      },
      {
        q: "Quanto costa un sito per un'impresa di Bellinzona?",
        a: "Il costo dipende da pagine, lingue e funzioni. Dopo una prima call ricevi un preventivo a fasi fisse, così sai cosa viene consegnato e quando.",
      },
      {
        q: "Il sito può comparire nelle ricerche con il nome del mio comune?",
        a: "Possiamo costruire pagine dedicate alle zone in cui lavori, come Giubiasco o Monte Carasso, con contenuti reali. Il posizionamento dipende anche dalla concorrenza e dal tempo, ma questa struttura aiuta Google a collegare la tua attività al territorio.",
      },
      {
        q: "Posso mostrare i lavori realizzati?",
        a: "Sì. Creiamo sezioni con foto, descrizioni e, se disponibili, referenze di clienti. Pubblichiamo solo ciò che puoi documentare.",
      },
      {
        q: "Il sito sarà adatto a chi cerca da smartphone?",
        a: "Sì. Il sito è progettato prima di tutto per lo smartphone, con pulsanti per chiamare o scrivere con un tocco e tempi di caricamento contenuti.",
      },
      {
        q: "Chi possiede dominio e codice?",
        a: "Li possiedi tu: dominio, hosting svizzero e codice sorgente restano di proprietà della tua azienda.",
      },
    ],
    related: [
      "/servizi/seo-locale",
      "/servizi/bellinzona",
      "/servizi/siti-web-lugano",
      "/servizi/siti-web-locarno",
      "/contatti",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 3. SITI WEB LOCARNO                                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "siti-web-locarno",
    city: "locarno",
    service: "siti-web",
    h1: "Creazione Siti Web a Locarno e sul Lago Maggiore",
    title: "Creazione Siti Web a Locarno e Lago Maggiore | Kreativalab",
    description:
      "Siti web a Locarno, Ascona e sul Lago Maggiore per hotel, ristoranti, attività turistiche e professionisti: multilingua, veloci e visibili su Google.",
    intro:
      "Locarno, Muralto, Minusio, Ascona e il Gambarogno vivono di turismo, ospitalità, eventi e commercio locale. Kreativalab realizza siti web multilingua per hotel, ristoranti, attività turistiche, negozi e professionisti della regione del Lago Maggiore: siti che si leggono bene da smartphone, che parlano la lingua dell'ospite e che si fanno trovare quando qualcuno cerca dove mangiare, dormire o cosa fare.",
    sections: [
      {
        h2: "Siti web per il turismo e le attività del Locarnese",
        paragraphs: [
          "La regione di Locarno ha una forte stagionalità: la primavera e l'estate, gli eventi sul lago e in Piazza Grande, i mesi del Locarno Film Festival portano un afflusso di visitatori che cercano online prima di arrivare. Hotel, ristoranti, bar, negozi e guide hanno poche settimane in cui farsi scegliere, e il sito deve essere già pronto quando parte la ricerca.",
          "Costruiamo siti che mettono in primo piano ciò che l'ospite vuole sapere: dove ti trovi rispetto al lago e al centro, orari, menù o camere, come prenotare o chiamare. Aggiungiamo informazioni utili per chi arriva da fuori, come parcheggi, accessi e lingue parlate.",
        ],
      },
      {
        h2: "Un sito in quattro lingue per chi viene da oltre Gottardo",
        paragraphs: [
          "A Locarno e Ascona gli ospiti arrivano da Svizzera tedesca e francese, dalla Germania, dall'Italia e da molti altri paesi. Una versione solo italiana lascia fuori una parte importante del pubblico. Realizziamo siti in italiano, tedesco, francese e inglese, con pagine e metadati per ogni lingua, così ogni versione può comparire nelle ricerche della lingua corrispondente.",
          "Curiamo anche i testi: non una traduzione meccanica, ma frasi naturali per chi legge, con i termini che gli ospiti cercano davvero, per esempio «hotel Ascona» o «ristorante vista lago».",
        ],
      },
      {
        h2: "Cosa include il progetto",
        paragraphs: [
          "Struttura delle pagine, testi, grafica, sviluppo, galleria fotografica leggera, moduli di contatto o di richiesta di prenotazione, dati strutturati per attività locale, sitemap e collegamento alla scheda Google Business Profile. Possiamo integrare strumenti di prenotazione esistenti oppure impostare un sistema semplice di richieste.",
          "Dominio, hosting svizzero e codice sorgente restano tuoi. Il preventivo è a fasi definite, così sai in anticipo cosa viene consegnato.",
        ],
      },
      {
        h2: "Come lavoriamo con chi opera a Locarno",
        paragraphs: [
          "Lavoriamo da Lugano, senza sede aperta al pubblico, e seguiamo i clienti del Locarnese a distanza con call e scambio di materiali. Per le attività stagionali pianifichiamo i tempi all'indietro: partiamo dalla data in cui il sito deve essere online e organizziamo di conseguenza testi, foto e collaudo.",
          "In media un sito aziendale richiede da tre a cinque settimane. Se hai un'apertura stagionale vicina, dillo subito: possiamo definire una prima versione essenziale e completarla in seguito.",
        ],
      },
      {
        h2: "Farsi trovare a Locarno, Ascona e Minusio",
        paragraphs: [
          "Nel turismo la scheda Google Business Profile, le foto aggiornate e le recensioni pesano quanto il sito. Possiamo ottimizzare la scheda, impostare orari stagionali e speciali, rispondere in modo coerente alle recensioni e tenere allineati i dati sulle principali piattaforme.",
          "Se vuoi, iniziamo con un controllo gratuito di come appare oggi la tua attività nelle ricerche locali in più lingue.",
        ],
      },
    ],
    areas: [
      "Locarno",
      "Muralto",
      "Minusio",
      "Orselina",
      "Tenero-Contra",
      "Ascona",
      "Losone",
      "Brissago",
      "Gambarogno",
      "Cugnasco-Gerra",
      "Gordola",
    ],
    sectors: [
      "Hotel, B&B e case vacanza",
      "Ristoranti, bar e lidi",
      "Attività turistiche ed escursioni",
      "Negozi e gallerie",
      "Organizzatori di eventi",
      "Studi medici e terapisti",
      "Artigiani e imprese edili",
      "Professionisti e consulenti",
    ],
    faqs: [
      {
        q: "Realizzate siti per hotel e ristoranti di Locarno e Ascona?",
        a: "Sì. Realizziamo siti multilingua con camere o menù, galleria fotografica leggera, informazioni per chi arriva da fuori e collegamento alla scheda Google Business Profile.",
      },
      {
        q: "Il sito può avere un sistema di prenotazione?",
        a: "Possiamo integrare strumenti di prenotazione già in uso oppure impostare un modulo di richiesta di prenotazione. La scelta dipende dalla tua attività e dal volume di richieste.",
      },
      {
        q: "Posso avere il sito in tedesco, francese e inglese?",
        a: "Sì. Costruiamo versioni in quattro lingue con pagine e metadati dedicati. I testi sono pensati per chi legge, non tradotti in modo meccanico.",
      },
      {
        q: "Riuscite a consegnare prima della stagione?",
        a: "In media servono da tre a cinque settimane per un sito strutturato. Se hai una scadenza stagionale, la usiamo come punto di partenza e pianifichiamo all'indietro, anche con una prima versione essenziale.",
      },
      {
        q: "Lavorate anche se non avete una sede a Locarno?",
        a: "Sì. Lavoriamo da Lugano senza sede aperta al pubblico e seguiamo i clienti del Locarnese a distanza, con incontri sul posto quando serve.",
      },
      {
        q: "Dominio e codice restano miei?",
        a: "Sì. Dominio, hosting svizzero e codice sorgente restano di proprietà della tua attività.",
      },
    ],
    related: [
      "/servizi/seo-locale",
      "/servizi/locarno",
      "/servizi/siti-web-bellinzona",
      "/servizi/siti-web-lugano",
      "/contatti",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 4. SITI WEB MENDRISIO                                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "siti-web-mendrisio",
    city: "mendrisio",
    service: "siti-web",
    h1: "Siti Web a Mendrisio e nel Mendrisiotto",
    title: "Siti Web a Mendrisio e nel Mendrisiotto | Kreativalab",
    description:
      "Siti web a Mendrisio, Chiasso e nel Mendrisiotto per aziende, commercianti e professionisti: veloci, multilingua e pensati per clienti svizzeri e italiani.",
    intro:
      "Il Mendrisiotto è una zona di confine: aziende che esportano, commercianti che servono clienti svizzeri e italiani, studi professionali, artigiani e attività legate al turismo e alla cultura. Kreativalab realizza siti web per le imprese di Mendrisio, Chiasso, Balerna, Stabio e dei comuni vicini, con testi curati in italiano e, quando serve, in tedesco, francese e inglese.",
    sections: [
      {
        h2: "Siti web per le imprese del Mendrisiotto",
        paragraphs: [
          "Chi lavora tra Mendrisio, Chiasso e Stabio sa che il pubblico non si ferma al confine: molti clienti arrivano dalla provincia di Como e di Varese, e molti dipendenti sono frontalieri. Un sito efficace deve parlare a entrambi i lati, con informazioni chiare su prezzi, modalità di pagamento, orari e, dove serve, condizioni per chi viene dall'estero.",
          "Costruiamo siti con una struttura semplice e testi precisi: che cosa offri, dove ti trovi, come si fa a contattarti o a ordinare. Aggiungiamo pagine per le zone che servi, in modo che la tua attività venga associata alle ricerche del Mendrisiotto.",
        ],
      },
      {
        h2: "Un sito per clienti svizzeri e italiani",
        paragraphs: [
          "Nelle ricerche di confine cambiano le parole e cambiano le aspettative. Un cliente svizzero cerca spesso con il nome del comune o con «Ticino»; un cliente italiano può cercare con il nome della città di confine o con «Svizzera». Impostiamo titoli, descrizioni e contenuti per coprire entrambe le abitudini senza forzature.",
          "Se vendi online o spedisci oltre confine, spieghiamo nel sito in modo trasparente le condizioni di spedizione, le imposte e i metodi di pagamento. Per i pagamenti svizzeri possiamo integrare TWINT e PostFinance, oltre alle carte.",
        ],
      },
      {
        h2: "Cosa include il progetto",
        paragraphs: [
          "Struttura delle pagine, testi, grafica, sviluppo, moduli di contatto, dati strutturati per attività locale, sitemap, gestione di privacy e cookie secondo le regole svizzere e collegamento alla scheda Google Business Profile. Il sito è predisposto per più lingue.",
          "Dominio, hosting svizzero e codice sorgente restano tuoi. Il preventivo è a fasi definite e senza costi nascosti.",
        ],
      },
      {
        h2: "Come lavoriamo con chi opera a Mendrisio",
        paragraphs: [
          "Partiamo da una call di circa 20 minuti per capire la tua attività, i clienti che vuoi raggiungere e la concorrenza. Lavoriamo da Lugano, senza sede aperta al pubblico, e seguiamo i clienti del Mendrisiotto a distanza o con incontri sul posto quando serve.",
          "In media un sito aziendale richiede da tre a cinque settimane. Durante lo sviluppo condividiamo gli avanzamenti e raccogliamo il materiale necessario: foto, descrizioni, listini, referenze.",
        ],
      },
      {
        h2: "Farsi trovare a Mendrisio, Chiasso e dintorni",
        paragraphs: [
          "La visibilità locale dipende dal sito ma anche dalla scheda Google Business Profile, dalle recensioni e dalla coerenza dei dati sulle directory. Ottimizziamo la scheda per i comuni in cui operi e impostiamo un piccolo piano di contenuti utili per chi cerca nel Mendrisiotto.",
          "Se vuoi, partiamo da un controllo gratuito di come appare oggi la tua attività nelle ricerche locali e dalle priorità che ne emergono.",
        ],
      },
    ],
    areas: [
      "Mendrisio",
      "Chiasso",
      "Balerna",
      "Stabio",
      "Novazzano",
      "Vacallo",
      "Coldrerio",
      "Morbio Inferiore",
      "Riva San Vitale",
      "Capolago",
      "Rancate",
    ],
    sectors: [
      "Aziende e industrie del territorio",
      "Commercianti e negozi",
      "Logistica e trasporti",
      "Studi professionali e fiduciari",
      "Ristoranti e osterie",
      "Artigiani e imprese edili",
      "Studi medici e dentistici",
      "Cultura, eventi e turismo",
    ],
    faqs: [
      {
        q: "Realizzate siti per aziende che hanno clienti sia in Svizzera sia in Italia?",
        a: "Sì. Impostiamo contenuti, titoli e informazioni pratiche per entrambi i pubblici, e se serve prepariamo versioni in più lingue.",
      },
      {
        q: "Si possono accettare TWINT e PostFinance sul sito?",
        a: "Sì, se il sito prevede vendite online. Possiamo integrare TWINT, PostFinance e carte tramite i principali fornitori di pagamento.",
      },
      {
        q: "Quanto costa un sito per un'attività del Mendrisiotto?",
        a: "Dipende da pagine, lingue e funzioni. Dopo una call di 20 minuti ricevi un preventivo a fasi fisse.",
      },
      {
        q: "Quanto tempo serve per pubblicare il sito?",
        a: "In media da tre a cinque settimane per un sito aziendale strutturato, dal primo allineamento al collaudo.",
      },
      {
        q: "Lavorate anche senza una sede a Mendrisio?",
        a: "Sì. Lavoriamo da Lugano senza sede aperta al pubblico e seguiamo i clienti a distanza, con incontri sul posto quando serve.",
      },
      {
        q: "Il codice del sito resta mio?",
        a: "Sì. Dominio, hosting svizzero e codice sorgente restano di proprietà della tua azienda.",
      },
    ],
    related: [
      "/servizi/seo-locale",
      "/servizi/mendrisio",
      "/servizi/ecommerce-lugano",
      "/servizi/siti-web-lugano",
      "/contatti",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 5. E-COMMERCE LUGANO                                                */
  /* ------------------------------------------------------------------ */
  {
    slug: "ecommerce-lugano",
    city: "lugano",
    service: "ecommerce",
    h1: "Sviluppo E-commerce a Lugano con TWINT e Pagamenti Svizzeri",
    title: "Sviluppo E-commerce a Lugano con TWINT | Kreativalab",
    description:
      "Sviluppo e-commerce a Lugano e in Ticino: negozio online veloce con TWINT, PostFinance, carte e checkout CHF/EUR, pensato per vendere in Svizzera.",
    intro:
      "Un negozio online in Svizzera ha esigenze particolari: pagamenti locali come TWINT e PostFinance, prezzi in franchi (e spesso anche in euro), spedizioni verso Svizzera e Italia, rispetto delle regole sulla privacy. Kreativalab sviluppa e-commerce per commercianti, produttori e attività di Lugano e del Ticino, con un checkout semplice, pagine prodotto ottimizzate per la ricerca e una struttura che resta facile da gestire.",
    sections: [
      {
        h2: "E-commerce a Lugano: cosa realizziamo",
        paragraphs: [
          "Sviluppiamo negozi online per piccoli e medi commercianti, produttori artigianali, boutique e aziende che vogliono vendere direttamente ai clienti. Possiamo partire da un catalogo di pochi prodotti e farlo crescere, oppure strutturare fin dall'inizio un assortimento ampio con categorie, varianti, scorte e promozioni.",
          "Ogni progetto parte dal modo in cui vendi oggi: negozio fisico, vendite su appuntamento, mercati, social. Il negozio online va a completare questi canali, non a complicarli.",
        ],
      },
      {
        h2: "Pagamenti svizzeri: TWINT, PostFinance, carte e fatturazione",
        paragraphs: [
          "I clienti svizzeri si aspettano di poter pagare con TWINT e PostFinance, oltre che con carta. Integriamo i principali fornitori di pagamento e impostiamo un checkout a pochi passaggi, valido da smartphone, in cui il cliente vede subito costi di spedizione e tempi.",
          "Gestiamo checkout multi-valuta in CHF ed EUR, utile per chi vende anche verso l'Italia, e prepariamo la parte di conferme d'ordine, ricevute e comunicazioni transazionali. Per le regole su privacy e cookie seguiamo le indicazioni svizzere.",
        ],
      },
      {
        h2: "Un e-commerce pensato per essere trovato",
        paragraphs: [
          "Un negozio online funziona se qualcuno lo trova. Per questo curiamo le schede prodotto (titoli, descrizioni, immagini leggere, dati strutturati), la struttura delle categorie e la velocità di caricamento, che influisce sia sulle vendite sia sul posizionamento.",
          "Per un'attività di Lugano aggiungiamo anche la parte locale: informazioni su ritiro in negozio, consegne in zona, orari e collegamento alla scheda Google Business Profile, così il negozio online e quello fisico si rafforzano a vicenda.",
        ],
      },
      {
        h2: "Come lavoriamo",
        paragraphs: [
          "Si parte da una call di circa 20 minuti: che cosa vendi, a chi, con quali margini e quali strumenti usi già (gestionale, magazzino, contabilità). Ricevi un preventivo a fasi definite. Un progetto e-commerce richiede in genere più tempo di un sito vetrina, e i tempi dipendono dalle dimensioni del catalogo e dalle integrazioni.",
          "Dopo la pubblicazione restiamo disponibili per manutenzione, nuove funzioni e ottimizzazioni basate sui dati reali di vendita.",
        ],
      },
    ],
    areas: [
      "Lugano",
      "Paradiso",
      "Massagno",
      "Viganello",
      "Cassarate",
      "Manno",
      "Lamone",
      "Agno",
      "Melide",
      "Canton Ticino",
    ],
    sectors: [
      "Boutique e moda",
      "Prodotti alimentari e artigianali",
      "Vino e specialità ticinesi",
      "Gioielli e orologi",
      "Arredamento e design",
      "Cosmetica e benessere",
      "Articoli sportivi e outdoor",
      "Produttori che vendono direttamente",
    ],
    faqs: [
      {
        q: "Si può pagare con TWINT nel negozio online?",
        a: "Sì. Integriamo TWINT, PostFinance e le principali carte tramite fornitori di pagamento affidabili, con un checkout adatto allo smartphone.",
      },
      {
        q: "Posso vendere in CHF ed EUR?",
        a: "Sì. Impostiamo un checkout multi-valuta in franchi ed euro, utile se vendi anche verso l'Italia.",
      },
      {
        q: "Quanto costa sviluppare un e-commerce a Lugano?",
        a: "Dipende da numero di prodotti, varianti, integrazioni e lingue. Dopo una call ricevi un preventivo a fasi fisse, senza costi nascosti.",
      },
      {
        q: "Posso collegare il negozio al mio gestionale o al magazzino?",
        a: "Possiamo valutare integrazioni con gestionali, magazzino e contabilità. Dipende dagli strumenti che usi: ne parliamo nella call iniziale.",
      },
      {
        q: "Il negozio sarà visibile su Google?",
        a: "Prepariamo schede prodotto, categorie e dati strutturati per la ricerca. Il posizionamento dipende anche da concorrenza e tempo, e lo si costruisce nel tempo con contenuti e recensioni.",
      },
      {
        q: "Chi possiede il negozio online?",
        a: "Dominio, hosting svizzero e codice sorgente restano di proprietà della tua azienda.",
      },
    ],
    related: [
      "/servizi/siti-web-lugano",
      "/servizi/seo-locale",
      "/servizi/software-su-misura",
      "/servizi/lugano",
      "/contatti",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 6. SOFTWARE SU MISURA TICINO                                        */
  /* ------------------------------------------------------------------ */
  {
    slug: "software-su-misura",
    city: "ticino",
    service: "software-su-misura",
    h1: "Software su Misura in Ticino: Gestionali e Web App per PMI",
    title: "Software su Misura in Ticino | Kreativalab",
    description:
      "Gestionali e web app su misura per PMI e professionisti in Ticino: dal prototipo alla produzione, con codice di tua proprietà e hosting svizzero.",
    intro:
      "Quando un foglio di calcolo non basta più e un software standard impone processi che non sono i tuoi, serve una soluzione fatta sulle tue esigenze. Kreativalab sviluppa gestionali, web app e piccole piattaforme su misura per PMI, studi professionali e associazioni del Ticino. Siamo anche un venture studio: sviluppiamo in proprio prodotti SaaS come Pratiko, ReviewDesk e CuraFamily, quindi conosciamo il lavoro dal prototipo alla messa in produzione.",
    sections: [
      {
        h2: "Quando conviene un software su misura",
        paragraphs: [
          "Un software su misura ha senso quando il tuo processo è specifico e nessuno strumento sul mercato lo copre bene: gestione di preventivi e cantieri, prenotazioni con regole particolari, schede clienti con campi dedicati, portali per collaboratori o fornitori, automazioni che collegano più strumenti. In questi casi pagare un abbonamento per funzioni che non usi, e adattarti a quelle che mancano, costa più di una soluzione costruita sulle tue esigenze.",
          "Non sempre la risposta è sviluppare da zero. Se esiste uno strumento che copre l'80% di ciò che ti serve, te lo diciamo, e valutiamo se conviene configurarlo e completarlo con un'integrazione.",
        ],
      },
      {
        h2: "Che cosa sviluppiamo",
        paragraphs: [
          "Gestionali per piccole imprese e studi, web app con area clienti, strumenti per generare preventivi e fatture, piattaforme di prenotazione, dashboard con i dati dell'attività, automazioni e integrazioni con strumenti già in uso. Lavoriamo con tecnologie web moderne, per avere applicazioni che funzionano da browser su computer e smartphone senza installazioni.",
          "Abbiamo sviluppato in proprio diversi prodotti, tra cui Pratiko per la fatturazione e i preventivi degli artigiani svizzeri, ReviewDesk per la gestione delle recensioni, CuraFamily per il coordinamento dell'assistenza a familiari anziani e Karepet per la cura degli animali domestici. Questa esperienza ci aiuta a progettare funzioni che le persone usano davvero.",
        ],
      },
      {
        h2: "Dal prototipo alla produzione",
        paragraphs: [
          "Proponiamo di partire da uno studio e da un prototipo: poche schermate funzionanti con i tuoi dati di esempio, per verificare insieme se la strada è giusta prima di investire nello sviluppo completo. Se il prototipo convince, si passa allo sviluppo a fasi, con consegne intermedie che puoi provare.",
          "Alla messa in produzione ci occupiamo di hosting, backup, sicurezza di base e formazione per chi userà il software. Dopo il rilascio restiamo disponibili per manutenzione e nuove funzioni.",
        ],
      },
      {
        h2: "Proprietà del codice, dati e privacy",
        paragraphs: [
          "Il codice sorgente e i dati restano di tua proprietà, e hosting e dominio sono intestati a te. Per i dati personali dei clienti seguiamo le regole svizzere sulla protezione dei dati e valutiamo con te dove e come conservarli.",
          "Preferiamo soluzioni semplici da mantenere nel tempo: tecnologie diffuse, codice ordinato e documentato, in modo che il software non dipenda da una sola persona.",
        ],
      },
      {
        h2: "Software su misura per le aziende del Ticino",
        paragraphs: [
          "Lavoriamo con imprese di Lugano, Bellinzona, Locarno e Mendrisio, in italiano e, se serve, con interfacce in più lingue. Conosciamo la realtà delle piccole aziende ticinesi: pochi collaboratori, molte attività diverse, bisogno di strumenti che non richiedano un reparto IT.",
          "Se hai un processo che oggi gestisci con fogli di calcolo, email e telefonate, racconta come funziona: ti diciamo se e come si può semplificare con un software.",
        ],
      },
    ],
    areas: [
      "Lugano",
      "Bellinzona",
      "Locarno",
      "Mendrisio",
      "Chiasso",
      "Canton Ticino",
    ],
    sectors: [
      "Imprese edili e artigiani",
      "Studi professionali e fiduciari",
      "Ristoranti e saloni",
      "Studi medici e terapisti",
      "Associazioni ed enti",
      "Piccole aziende commerciali",
      "Amministratori di stabili",
      "Startup e nuovi progetti",
    ],
    faqs: [
      {
        q: "Quanto costa un software su misura?",
        a: "Dipende da funzioni, utenti e integrazioni. Per questo proponiamo di partire da uno studio e da un prototipo: dopo averlo provato hai un'idea concreta dei costi dello sviluppo completo.",
      },
      {
        q: "Quanto tempo serve per sviluppare un gestionale?",
        a: "Un prototipo si può realizzare in tempi brevi. Lo sviluppo completo dipende dalla complessità: lo definiamo a fasi, con consegne intermedie che puoi provare.",
      },
      {
        q: "Il codice e i dati sono miei?",
        a: "Sì. Il codice sorgente e i dati restano di tua proprietà, e hosting e dominio sono intestati a te.",
      },
      {
        q: "Potete integrare il software con strumenti che uso già?",
        a: "Possiamo valutare integrazioni con strumenti di contabilità, email, calendari e altri servizi. Dipende dalle interfacce che mettono a disposizione, e ne parliamo nella call iniziale.",
      },
      {
        q: "Fate anche manutenzione dopo la consegna?",
        a: "Sì. Possiamo occuparci di manutenzione, aggiornamenti, backup e nuove funzioni, con un accordo ricorrente o a richiesta.",
      },
      {
        q: "E se esiste già un software che fa quello che mi serve?",
        a: "Te lo diciamo. Se uno strumento esistente copre la maggior parte delle tue esigenze, può convenire configurarlo e completarlo con piccole integrazioni invece di sviluppare da zero.",
      },
    ],
    related: [
      "/servizi/siti-web-lugano",
      "/servizi/ecommerce-lugano",
      "/servizi/seo-locale",
      "/prodotti",
      "/contatti",
    ],
  },
];
