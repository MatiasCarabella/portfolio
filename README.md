# Matías Carabella · Software Engineer

[**Visit my portfolio**](https://matiascarabella.github.io/portfolio/?design=lethe) · [GitHub](https://github.com/MatiasCarabella) · [LinkedIn](https://www.linkedin.com/in/matiascarabella/)

I built this site to share my work and experiment with how typography, illustration and motion change the feel of the same page. Each design has its own artwork, from the moving rings in Flux to the fractured marble portrait in Lethe.

## Explore the designs

| [Flux](https://matiascarabella.github.io/portfolio/?design=flux) | [Solstice](https://matiascarabella.github.io/portfolio/?design=solstice) |
| :---: | :---: |
| [![Mint rings tracing a trefoil on a dark grid](docs/themes/flux.png)](https://matiascarabella.github.io/portfolio/?design=flux) | [![An orange sun above layers of mountain ridges](docs/themes/solstice.png)](https://matiascarabella.github.io/portfolio/?design=solstice) |
| **[Apex](https://matiascarabella.github.io/portfolio/?design=apex)** | **[Lethe](https://matiascarabella.github.io/portfolio/?design=lethe)** |
| [![A race car split between its painted body and a technical drawing](docs/themes/apex.png)](https://matiascarabella.github.io/portfolio/?design=apex) | [![A grayscale marble portrait framed by geometric linework](docs/themes/lethe.png)](https://matiascarabella.github.io/portfolio/?design=lethe) |

Choose a design with the palette icon. Each one works in light and dark mode, and the site remembers your choices. A direct design link opens that version without overwriting your saved preference.

## How it works

- **Artwork** — Vanilla JavaScript and the Canvas API draw the hero illustrations. Animation pauses when the artwork leaves the viewport and respects reduced-motion preferences.
- **Languages** — Switch between English, Spanish and Brazilian Portuguese. CVs are available in English and Spanish.
- **Projects** — The site fetches public repositories from GitHub, puts three featured projects first and lets visitors filter by programming language.
- **Layout** — CSS custom properties carry each design through the navigation, experience timeline, technology cards and footer. On mobile, projects become a swipeable carousel.

## Run locally

Use Node.js 26 LTS and the included npm.

```sh
git clone https://github.com/MatiasCarabella/portfolio.git
cd portfolio
npm ci
npm run dev
```

Open the URL Vite prints, usually [localhost:5173/portfolio/](http://localhost:5173/portfolio/). To preview the production build, run `npm run build` followed by `npm run preview`.

## Deployment

The [GitHub Pages workflow](.github/workflows/deploy.yml) builds the site with Vite and publishes `dist/` on pushes to `main`. The base path is set to `/portfolio/` in [vite.config.js](vite.config.js).

[MIT License](LICENSE)
