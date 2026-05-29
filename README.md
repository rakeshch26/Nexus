# Acme Console — Applications Landing Page

A landing page where a user sees all of their applications and switches between
environments (Development / Staging / Production) from a dropdown. Switching the
environment updates each application's **status, version, endpoint URL, region,
uptime and last-deploy** time — so the switcher drives real state, not just a label.

Built with **React 18**, **Vite**, and **styled-components**.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

## Project structure

```
app-console/
├─ index.html                 # Loads fonts (Bricolage Grotesque + IBM Plex)
├─ src/
│  ├─ main.jsx                # React entry
│  ├─ App.jsx                 # ThemeProvider + hero + summary stats + grid
│  ├─ theme.js                # Design tokens (colors, env colors, fonts, radii)
│  ├─ GlobalStyle.js          # createGlobalStyle: background atmosphere, scrollbars
│  ├─ data/
│  │  └─ applications.js      # Apps + environments + per-environment snapshots
│  └─ components/
│     ├─ TopBar.jsx           # Brand + environment switcher
│     ├─ EnvironmentSwitcher.jsx  # Custom dropdown (click-outside, Esc, a11y roles)
│     ├─ ApplicationGrid.jsx  # Responsive grid, staggered entrance
│     ├─ ApplicationCard.jsx  # Per-app card, env-coded accent
│     └─ StatusBadge.jsx      # Healthy / Degraded / Down / Deploying pill
```

## Where to plug in real data

Replace `src/data/applications.js` with data from your API. The shape each card
expects per environment is:

```js
{ status, version, url, region, deployedAt, uptime }
```

`status` can be `"healthy" | "degraded" | "down" | "deploying"` (mapped to colors
in `theme.js` → `status`). The environment list and its colors live in
`environments` (data file) and `theme.env` (theme).

## Notes

- The environment switcher is a custom component (not a native `<select>`) so it
  can show per-environment color + description and be fully styled. It supports
  click-outside-to-close, `Escape`, and `listbox`/`option` ARIA roles.
- Selected environment is held in `App.jsx` state (`envId`), defaulting to
  `production`. Lift it to a router/query param or context if you need it shared.
