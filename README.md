# Diamond Baseball

A touch-first 3D baseball gameplay prototype built with TypeScript, Three.js, and Vite. It currently opens directly into an exhibition game between the fictional Comets and Harbor.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL on a desktop browser or on an iPad on the same network. The virtual stick aims the batting/pitching reticle; WASD or arrow keys work on keyboard, Enter starts a pitch, and Space swings or pitches.

## Gameplay in this slice

- Nine-inning game loop with three outs, three strikes, four balls, base runners, walks, hits, and runs. Tied games continue into extra innings.
- Human bats for the Comets in the top halves and pitches for the Comets in the bottom halves. The CPU pitches, bats, and resolves fielding automatically.
- Batting uses a contact, power, or bunt approach. Pitching offers a four-seam fastball, changeup, slider, and curveball.
- The generated Riverside Park ballpark and fictional player cards are original placeholder content.
- Settings, lineup, and pause buttons are intentionally visual placeholders.

## Deploy to GitHub Pages

The included Actions workflow builds and deploys the game to Pages. The build also refreshes the static site files at the repository root, so the game still works if Pages is set to publish the `main` branch with Jekyll instead of using the workflow. For the Actions artifact deployment, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The Vite base path is configured for `/diamond-baseball/`.
