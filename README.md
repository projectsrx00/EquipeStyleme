# StyleMe

Aplicación web de armario virtual y planificación de atuendos desarrollada con **React (Router v5)**, **Redux** y **CSS modular**, con soporte multiidioma (incluyendo francés, inglés, español y árabe con adaptación RTL) y transiciones fluidas entre vistas de autenticación mediante la **View Transitions API**.

## Características principales

- **Autenticación con transiciones fluidas:** vistas de *Login*, *Register* y *Forgot Password* unificadas bajo `auth.css`, con panel visual compartido (`--auth-visual-image`), animaciones direccionales (`auth-vt-back`) y selector de idioma flotante.
- **Armario virtual y gestión de prendas:** organización de ropa, alta de prendas y ficha de detalle.
- **Conjuntos, favoritos y colecciones:** creación de *outfits*, guardado de favoritos y agrupación por colecciones.
- **Asistente y calendario:** recomendaciones de estilo (*Smart Stylist*) y planificación diaria en calendario.
- **Persistencia local:** sincronización del estado y datos de usuario mediante Redux y `localStorage`.

## Capturas de pantalla

> Coloca las imágenes en `docs/screenshots/` (o ajusta las rutas relativas según donde guardes tus capturas exportadas).

| Vista | Ruta de captura |
| :--- | :--- |
| Login | `docs/screenshots/login.png` |
| Register | `docs/screenshots/register.png` |
| Forgot Password | `docs/screenshots/forgot-password.png` |
| Garde-robe (Armario) | `docs/screenshots/garde-robe.png` |
| Ajout d'un vêtement | `docs/screenshots/add-clothing.png` |
| Tenues (Conjuntos) | `docs/screenshots/outfits.png` |
| Favoris | `docs/screenshots/favorites.png` |
| Smart Stylist | `docs/screenshots/smart-stylist.png` |
| Calendrier | `docs/screenshots/calendar.png` |
| Collections | `docs/screenshots/collections.png` |
| About | `docs/screenshots/about.png` |

### Vista previa

- **Garde-robe:** ![Capture : garde-robe](docs/screenshots/garde-robe.png)
- **Ajout d'un vêtement:** ![Capture : ajout d’un vêtement](docs/screenshots/add-clothing.png)
- **Tenues:** ![Capture : tenues](docs/screenshots/outfits.png)
- **Favoris:** ![Capture : favoris](docs/screenshots/favorites.png)
- **Smart Stylist:** ![Capture : Smart Stylist](docs/screenshots/smart-stylist.png)
- **Calendrier:** ![Capture : calendrier](docs/screenshots/calendar.png)
- **Collections:** ![Capture : collections](docs/screenshots/collections.png)
- **About:** ![Capture : About](docs/screenshots/about.png)

## Estructura del proyecto

```text
styleme/
├── package.json
├── public/
│   └── index.html
└── src/
    ├── index.js                 # Punto de entrada
    ├── App.js                   # Rutas (React Router v5)
    ├── redux/
    │   ├── store.js
    │   └── slices/              # Ropa, conjuntos, calendario, colecciones, auth
    ├── utils/
    │   └── storage.js           # Persistencia en localStorage
    ├── components/              # Navbar, tarjetas, formularios, LanguageSwitcher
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
        └── global.css           # Estilos globales y fuentes
