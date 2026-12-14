# Frozen — Muz Yurak

A bilingual, interactive fan experience set in Arendelle. Uzbek is the default language. The English toggle stays selected across visits.

[GitHub Pages](https://asilbeknuraliyev.github.io/frozen-cinematic-experience/) · [Deployments](https://github.com/asilbeknuraliyev/frozen-cinematic-experience/actions/workflows/deploy.yml)

![Muz Yurak homepage with the palace above the fjord](docs/home.jpg)

## Explore

| Route | Experience |
| --- | --- |
| `/` | Switch between three landscapes, turn on wind and chimes, or follow the pinned prologue. |
| `/characters/` | Open illustrated cards for five characters to see their stories and personality profiles. |
| `/story/` | Scroll through five chapters or jump between them with the diamond markers. |
| `/soundtrack/` | Play, pause, seek and switch between four synthesized themes. The ice ring responds to measured audio frequencies. |
| `/world/` | Select a map location, zoom into the illustration and explore the gallery. Use the arrow keys in the lightbox. |

![Character cards with illustrated emblems](docs/characters.jpg)

[View the mobile layout](docs/mobile.jpg)

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

For a production check, run the following commands. Open the project path printed by Vite, including the trailing slash.

```sh
npm run lint
npm run build
npm run preview
```

Run the browser checks after building. Install Chromium once with `npx playwright install chromium` or set `CHROMIUM_PATH` to a local Chromium executable.

```sh
npm test
```

Playwright visits all five routes at 390, 820 and 1366 pixels, tests the language switch, modals, timeline, player and map, and checks for failed requests and console errors.

## Implementation

- React, TypeScript, Vite and Tailwind CSS handle the UI. Fonts and WebP illustrations ship with the build.
- Framer Motion handles shared images and the crystalline route wipe. Lenis follows GSAP’s ticker. ScrollTrigger controls parallax, chapter changes and the prologue.
- Three.js loads separately. The WebGL2 overlay uses a procedural aurora, particles and faceted geometry. Rendering targets 60 fps with pixel density capped at 1.5 and adaptive resolution on slower devices. Content remains usable without WebGL2.
- Web Audio generates wind, bells and short instrumental interpretations of the themes. Playback requires a user gesture and works without a network connection after loading the page.
- Reduced motion preferences disable pinning and the custom cursor. Escape closes dialogs.

## GitHub Pages

The production base in `vite.config.ts` matches the repository name. The build runs `routes.js` to emit a directory index for each deep link. Choose **Settings → Pages → Source → GitHub Actions**. Each push to `main` runs the lint and build checks, uploads `dist/` and deploys it through `.github/workflows/deploy.yml`. The workflow also supports manual runs.

## Credits

An unofficial fan project. Frozen and its characters belong to Disney. Songs by Kristen Anderson-Lopez and Robert Lopez. The player uses short synthesized arrangements and includes no original soundtrack recordings. Illustrations were generated for this project. Personality scores are editorial interpretations.
