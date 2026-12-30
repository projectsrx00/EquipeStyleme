# FIFA Manager – TP 9 (React 18 + Redux)

Application web de gestion des compétitions de football d'une fédération : championnats, clubs, joueurs et matchs.

Module M204 – Développer en FrontEnd · Filière DEVOWFS · OFPPT · 2026/2027

## Technologies

- React 18 (create-react-app)
- Redux classique : `createStore`, `combineReducers`
- Middlewares : `redux-thunk` et `loggerMiddleware` (écrit à la main)
- React Router v6
- `useSelector` / `useDispatch` (react-redux)
- Données initiales récupérées depuis l'API `https://worldcup26.ir/`

## Installation

```bash
npm install
npm install redux@4 react-redux@8 redux-thunk@2.4.2 react-icons
npm start
```

Compte de test : `admin` / `admin123` (ou créer un compte via la page d'inscription).

## Structure du projet

```
src/
├── App.jsx                  # routes + navbar + routes protégées
├── index.js                 # <Provider store={store}>
├── Style.css, Pages.css
├── composants/
│   ├── Accueil.jsx, About.jsx, Connexion.jsx, Registrer.jsx
│   ├── leagues/  LeagueList, LeagueDetail, LeagueForm
│   ├── clubs/    ClubList, ClubDetail, ClubForm
│   ├── players/  PlayerList, PlayerDetail, PlayerForm
│   └── matchs/   MatchList, MatchDetail, MatchForm
└── redux/
    ├── actionTypes.js
    ├── store.js
    ├── actions/      authActions.js, dataActions.js (thunk + API)
    ├── middleware/   loggerMiddleware.js
    └── reducers/     auth, league, club, player, match + index.js (combineReducers)
```

## Architecture Redux

| Branche du store | Contenu |
|---|---|
| `state.auth` | `isAuthenticated`, `user`, `users`, `error` |
| `state.league` | `leagues`, `loading`, `error` |
| `state.club` | `clubs`, `loading`, `error` |
| `state.player` | `players`, `loading`, `error` |
| `state.match` | `matchs`, `loading`, `error` |

- **redux-thunk** : le thunk `loadInitialData` appelle l'API au démarrage (championnats, clubs, matchs) et remplit le store.
- **loggerMiddleware** : affiche chaque action dans la console (état avant / après) et bloque les actions de modification (`ADD_*`, `UPDATE_*`, `DELETE_*`) si l'utilisateur n'est pas connecté (redirection vers `/login`).

## Fonctionnalités

- Authentification : connexion, déconnexion, inscription
- Pages protégées : accès impossible sans connexion
- Championnats, clubs, joueurs, matchs : liste (cartes), détail, ajout, modification
- Filtres et tri sur chaque page de liste
- Tableau de bord et 5 prochains matchs sur l'accueil

## Captures d'écran

### Connexion
![Connexion](screenshots/connexion.png)

### Inscription
![Inscription](screenshots/inscription.png)

### Accueil
![Accueil](screenshots/accueil.png)

### Championnats
![Liste des championnats](screenshots/leagues-liste.png)
![Détail d'un championnat](screenshots/leagues-detail.png)
![Formulaire championnat](screenshots/leagues-form.png)

### Clubs
![Liste des clubs](screenshots/clubs-liste.png)
![Détail d'un club](screenshots/clubs-detail.png)
![Formulaire club](screenshots/clubs-form.png)

### Joueurs
![Liste des joueurs](screenshots/players-liste.png)
![Détail d'un joueur](screenshots/players-detail.png)
![Formulaire joueur](screenshots/players-form.png)

### Matchs
![Liste des matchs](screenshots/matchs-liste.png)
![Détail d'un match](screenshots/matchs-detail.png)
![Formulaire match](screenshots/matchs-form.png)

### Console : loggerMiddleware
![loggerMiddleware](screenshots/logger-console.png)

## Auteur

Prénom Nom – DEVOWFS 2ème année
