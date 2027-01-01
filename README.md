# mae tao ♡ author website

A single-file website for author Mae Tao: your debut book (3D cover, mini 3D library, release countdown),
eBook / signed-copy buy buttons, newsletter + secret shelf, community board (characters, emoji reactions, GIFs and photos), early reader team, events and letters in envelopes.

## Editing
Everything you'll change lives in the **settings block at the top of `index.html`** (`window.MAE_SITE`):
books, prices, buy links, bio, events, letters, newsletter and contact links, socials, bonus content.

## Hosting
Served with GitHub Pages from the `main` branch. Any change pushed to `main` goes live in a minute or two.

## The playful parts (`play/`)
The home page is a tennis court you can play on, and the whole site reacts to the cursor. It all lives in `play/`:
- `play/play.css` and `play/play.js`: the court, the three mini games, the look switcher, the Ctrl+K menu, and the small reactions on every page.
- `play/matter.min.js`: [matter-js](https://brm.io/matter-js/) 0.20.0 (MIT), for the bouncing balls, stickers and pillows.

The book, badge, photo and name on the court come from the settings block, so changing them there changes the court.
After editing a file in `play/`, change the `?v=` number where `index.html` loads it, so readers get the new one.

## Community board
Runs in preview mode until a free Supabase database is connected. See `SETUP-community.md` and `supabase/schema.sql`.

## Newsletter (own system: Supabase + Gmail relay)
Signup pop-up, reader magnet, double opt-in, trope poll, ask-me-anything, author swap exchange (`/swap`) and a private dashboard (`/admin`).
Letters send from mtao.author@gmail.com through a Google Apps Script relay (`apps-script/`).
Setup steps, deliverability notes and launch tests: **`SETUP-newsletter.md`**. Website settings: `nl/config.js`.
