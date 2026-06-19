# UniBook Client - Esame di Web III

Client per il social network **UniBook**, sviluppato come applicazione Angular standalone a partire dal boilerplate iniziale. Il progetto implementa tutte le funzionalità applicative richieste, integrando il backend di riferimento e garantendo la rispondenza alle linee guida di accessibilità WCAG AA, conformità a TypeScript strict e adozione del Change Detection asincrono `OnPush` tramite Angular Signals.

---

## 🛠️ Tecnologie Utilizzate

1. **Angular (v21+)**: Utilizzo esclusivo di Standalone Components e architettura a componenti atomici e focalizzati.
2. **Angular Material (v21+) & Angular CDK**: Adozione della libreria di componenti UI per la realizzazione di interfacce accessibili, moduli di input, card e finestre modali di dialogo.
3. **Angular Signals**: Gestione reattiva dello stato locale, calcolo degli stati derivati (`computed()`) e sincronizzazione ottimistica dell'interfaccia utente.
4. **Angular Forms Signals**: Gestione dei form reattivi con controllo dinamico, messaggi di validazione in tempo reale e reset sicuro.
5. **Vanilla CSS**: Stili personalizzati con gradienti fluidi, supporto a transizioni fluide, effetto glassmorphism per i pannelli e layout responsivo.

---

## 🚀 Funzionalità Implementate

### 1. Libreria UI & Layout Principale (Angular Material)
- Adozione completa di **Angular Material** (`MatCardModule`, `MatButtonModule`, `MatIconModule`, `MatInputModule`, `MatDialogModule`, `MatListModule`).
- Tema personalizzato definito in `src/material-theme.scss` ed integrato nella pipeline di build in `angular.json`.
- Layout globale protetto (`ProtectedLayout`) arricchito con icone Material di navigazione per **Home**, **Ricerca**, **Profilo** e **Logout**.

### 2. Rotte e Caricamento Pigro (Lazy Loading)
- Tutte le rotte principali dell'applicazione sono state configurate per il **Lazy Loading** in `src/app/app.routes.ts` usando `loadComponent: () => import(...)` per ottimizzare i tempi di caricamento iniziali e ridurre il bundle iniziale (bundle size ridotta).

### 3. Gestione dei Post (`PostComponent`)
- Visualizzazione completa dei post all'interno delle card, comprensiva di:
  - Avatar dell'autore (con fallback sull'icona predefinita se assente).
  - Collegamento al profilo pubblico dell'autore.
  - Data di pubblicazione formattata localmente tramite `DatePipe`.
  - Pulsante di eliminazione visibile unicamente all'autore del post.
- **Like / Unlike Ottimistico**: Stato del like e conteggio aggiornati immediatamente sull'interfaccia utente al click, con rollback automatico in caso di errore della chiamata API.

### 4. Creazione Post con Immagini (`CreatePostComponent`)
- Textarea reattiva con limite massimo di 500 caratteri, gestito tramite validazioni dichiarative con `@angular/forms/signals`.
- Pulsante per la selezione dell'immagine del post locale, con visualizzazione dell'anteprima e validazione del tipo MIME del file.
- Integrazione con `MediaApiService.uploadPostImage()` per caricare l'immagine prima dell'effettivo invio del post.

### 5. Feed Personale (Home)
- Visualizzazione dei post propri e degli utenti seguiti in ordine cronologico inverso.
- Integrazione di `FeedService` di stato reattivo con supporto ad aggiornamento manuale (refresh), indicatori di caricamento e gestione degli errori di rete.

### 6. Ricerca Utenti (`Search` Page)
- Input di ricerca con debounce di 300ms e filtro sui valori duplicati (`distinctUntilChanged`) per evitare chiamate ridondanti all'API.
- Ricerca per nome e cognome con rendering reattivo dei risultati e degli stati alternativi (caricamento, errore e risultati vuoti).

### 7. Profilo Utente (`Profile` & `ProfileService`)
- Centralizzazione dello stato della pagina di profilo all'interno di `ProfileService`.
- **Profilo Pubblico**: Visualizzazione dei dati dell'utente, del numero di follower/seguiti e del feed personale dei suoi post in ordine cronologico inverso.
- **Follow / Unfollow Ottimistico**: Pulsante per seguire o smettere di seguire l'utente con aggiornamento istantaneo del conteggio dei follower.
- **Profilo Privato**: Visualizzazione delle statistiche dell'utente loggato, dei propri post e pulsante per l'apertura del modulo di modifica.

### 8. Modifica Profilo (`EditProfileDialog`)
- Finestra modale di dialogo (`MatDialog`) per modificare la biografia e caricare un nuovo avatar.
- Supporto all'upload asincrono dell'avatar tramite `MediaApiService.uploadAvatar()`.

---

## 📂 Struttura del Progetto

```
src/
├── app/
│   ├── core/                  # Autenticazione, Interceptor, Route Guards, Servizi API
│   ├── layouts/               # Layout dell'applicazione (Auth, Protected)
│   ├── pages/                 # Pagine dell'applicazione
│   │   ├── home/              # Feed e Sessione attiva
│   │   ├── login/             # Login utente
│   │   ├── register/          # Registrazione utente
│   │   ├── search/            # Ricerca utenti con debounce
│   │   └── profile/           # Profilo personale/pubblico e Dialog di modifica
│   ├── shared/                # Componenti riutilizzabili (Post, CreatePost)
│   ├── app.config.ts          # Configurazione globale e providers
│   ├── app.routes.ts          # Definizione rotte lazy-loaded
│   └── main.ts                # Bootstrap dell'app
├── index.html                 # Template HTML principale con font ed icone
├── material-theme.scss        # Configurazione tema Material 3
└── styles.css                 # CSS globale e variabili di design
```

---

## 🚦 Comandi Utili

### Installazione Dipendenze
```bash
npm install
```

### Avvio Server di Sviluppo
```bash
npm start
```
Apre l'applicazione su `http://localhost:4200/`.

### Esecuzione dei Test
```bash
npm test
```

### Controllo Qualità & Standard Sintattici (Linter)
```bash
npm run lint
```

### Compilazione in Produzione (Build)
```bash
npm run build
```
Genera i file compilati e ottimizzati nella cartella `dist/unibook-client`.

---

## 🛡️ Rispetto dei Requisiti di Sviluppo
- **Nessuna Direttiva ngClass / ngStyle**: Gestione delle classi e degli stili condizionali tramite i class binding nativi di Angular (es. `[class.is-invalid]`).
- **Nessun Decoratore Forbidden**: Zero usi di `@Input`, `@Output`, `@HostBinding`, o `@HostListener`, sostituiti dalle funzioni native equivalenti `input()`, `output()` e dall'oggetto `host` nella definizione del componente.
- **Strict TypeScript & Accessibilità WCAG AA**: Utilizzo costante dei tipi forti (zero `any`), gestione corretta del focus, etichette semantiche ed attributi ARIA per garantire la rispondenza alle verifiche di accessibilità (AXE checks superati).
