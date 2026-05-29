# The Midnight Café — Standalone Interactive Page

A cozy, cartoon-style single-page web experience: a fictional late-night café menu that feels like a living illustration (chalk textures, warm candlelight colors, wobbly borders, steam animations, and tactile interactions).

## What’s Inside

- **Hero / Entrance**: Steam animation + glowing “Enter the Café →” button that scrolls to the menu and makes the header sticky.
- **Interactive Menu Board**: Category tabs filter items (Coffee / Tea / Bakes / Specials).
- **Favourites**: ☆ / ★ toggle per item + live favourites counter.
- **Order Drawer**: Slide-in cart drawer, DOM-built order items (no `innerHTML`), remove buttons, and live total.
- **Mood Toggle**: Candlelight / Rainy Night / Garden Morning themes via `data-mood` on `body`, persisted with `localStorage` (`cafe-mood`).
- **Guestbook**: Form validation, character counter, dynamic entry creation + soft entrance animation, persisted with `localStorage`.
- **Scroll Reveal**: IntersectionObserver reveal with staggered delays and `prefers-reduced-motion` support.
- **Reading Progress Bar**: rAF-throttled scroll progress bar with `aria-valuenow` updates.

## Tech

- **Vanilla HTML + CSS + JavaScript** (no frameworks)
- **Google Fonts**: Fredoka One (headlines), Nunito (UI/body), Caveat (prices/labels)

## Project Structure

- `index.html` — all markup
- `style.css` — all styles (palette variables, animations, mood overrides)
- `script.js` — all interactions (tabs, favourites, order drawer, mood + guestbook persistence, reveal, progress)

## Run Locally

This is a static site. You can open `index.html` directly, but using a local server is recommended (for consistent `localStorage` behavior across browsers).

### Option A: Python

```bash
python -m http.server 5500
```

Then open:

- `http://localhost:5500/`

### Option B: VS Code Live Server

- Install “Live Server” extension
- Right-click `index.html` → **Open with Live Server**

## Notes

This is an interactive concept page for a fictional café — not a real business site.
