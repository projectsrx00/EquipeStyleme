# StyleMe

Application web de garde-robe virtuelle et de planification de tenues, développée avec **React** (Router v5), **Redux Toolkit** et CSS. Elle est multilingue (français, anglais, espagnol et arabe avec adaptation RTL) et propose des transitions fluides entre les écrans d'authentification grâce à la **View Transitions API**.

**Démo en ligne :** https://projectsrx00.github.io/EquipeStyleme/

## Fonctionnalités principales

- **Authentification :** vues Login, Register et Forgot Password avec un style commun (`auth.css`), un panneau visuel partagé (`--auth-visual-image`), des animations directionnelles (`auth-vt-back`) et un sélecteur de langue flottant.
- **Garde-robe :** organisation et ajout des vêtements, fiche de détail.
- **Tenues :** création de tenues, favoris et collections.
- **Styliste et calendrier :** recommandations de style (Smart Stylist) et planification quotidienne.
- **Persistance locale :** données synchronisées avec Redux et `localStorage`.

## Équipe

| Membre | Rôle |
|---|---|
| Rania Ellaghmich | Coordination |
| Maha Hamdan | Redux et données |
| Romayssae Akhrouf | Garde-robe |
| Hafssa El Abbous | Authentification et Smart Stylist |
| Lamiae El Ftouh | Calendrier, collections et design |

## Captures d'écran

### Connexion

![Connexion](screenshots/01-connexion.png)

### Inscription

![Inscription](screenshots/02-inscription.png)

### Ma garde-robe

![Ma garde-robe](screenshots/03-garde-robe.png)

### Ajouter un vêtement

![Ajouter un vêtement](screenshots/04-ajout-vetement.png)

### Créer une tenue

![Créer une tenue](screenshots/05-creer-tenue.png)

### Mes tenues et favoris

![Mes tenues et favoris](screenshots/06-mes-tenues.png)

### Styliste intelligent

![Styliste intelligent](screenshots/07-styliste-intelligent.png)

### Calendrier

![Calendrier](screenshots/08-calendrier.png)

### Collections

![Collections](screenshots/09-collections.png)

### À propos

![À propos](screenshots/10-a-propos.png)

## Structure du projet

```text
styleme/
├── package.json
├── public/
│   └── index.html
└── src/
    ├── index.js                 # Point d'entrée
    ├── App.js                   # Routes (React Router v5)
    ├── redux/
    │   ├── store.js
    │   └── slices/              # Vêtements, tenues, calendrier, collections, auth
    ├── utils/
    │   └── storage.js           # Persistance localStorage
    ├── components/              # Navbar, cartes, formulaires, LanguageSwitcher
    ├── pages/
    │   ├── Home
    │   ├── Wardrobe
    │   ├── AddClothing
    │   ├── ClothingDetail
    │   ├── Outfits
    │   ├── Favorites
    │   ├── SmartStylist
    │   ├── Calendar
    │   ├── Collections
    │   └── About
    └── styles/
        └── global.css           # Styles globaux et polices
```
