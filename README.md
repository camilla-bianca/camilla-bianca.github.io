# Camilla Bianca's Portfolio

Personal portfolio website for a Game Programmer (me!), built to showcase professional and personal game development projects.

🔗 **Live site:** [camilla-bianca.github.io](https://camilla-bianca.github.io)

## Built with

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [react-i18next](https://react.i18next.com/) (Italian / English support)

## Features

- Responsive design, mobile-friendly navigation
- Expandable project grid with hover previews
- Dedicated page for each project, with image gallery and lightbox
- Link previews (Open Graph) for the home page and every project
- Bilingual content (IT/EN)

## Run it locally

```bash
npm install
npm run dev
```

Other commands: `npm run build` (production build), `npm run lint`.

## Adding a project

1. Add an entry to `src/data/projects.js` (newest first).
2. Add its texts to `src/i18n/locales/it.json` and `en.json`.
3. Put the images in `public/images/projects/<folder>/`, then run `node scripts/generate-gallery-images.mjs` (thumbnails and lightbox sizes) and `node scripts/generate-og-images.mjs` (share images).

Every push to `main` builds and deploys the site with GitHub Actions.

## License

This repository contains the source code for a personal portfolio and is not licensed for reuse. Feel free to look around, but please don't copy the content or design as your own.
