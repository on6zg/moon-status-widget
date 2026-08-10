# moon-status-widget

A tiny, self-contained **live Moon status card** for amateur radio / EME
operators. Shows the Moon's phase, illumination, azimuth, elevation, distance,
and moonrise/moonset for your station — updating live in the browser.

- **No API keys, no server, no tracking.** All astronomy is computed in the
  browser with a vendored [SunCalc](https://github.com/mourner/suncalc) build.
- **Drop-in.** One empty `<div>` plus your location — the markup is generated
  for you.
- **Configure with a grid locator or lat/lon.** Amateurs just enter their
  Maidenhead locator.
- **Theme-friendly.** Self-contained CSS with overridable custom properties and
  automatic dark-mode.

Built for and running on [dl6zg.cc](https://dl6zg.cc) — shared so other stations
can add the same card to their own sites.

## Demo

Open `index.html` in a browser, or host the folder anywhere static. Type a grid
locator and the card follows the Moon from that location.

## Install

Copy three files to your site:

- `suncalc.js`
- `moon-widget.js`
- `moon-widget.css`

## Usage

Pick **one** way to set your location:

```html
<link rel="stylesheet" href="moon-widget.css">

<!-- by Maidenhead grid locator (4 or 6 characters) -->
<div class="moon-status-widget" data-locator="JO21WA"></div>

<!-- ...or by latitude / longitude in decimal degrees -->
<div class="moon-status-widget" data-lat="51.02" data-lon="5.875"></div>

<script src="suncalc.js"></script>
<script src="moon-widget.js"></script>
```

That's it. The script finds every `.moon-status-widget` on the page, builds the
card, and refreshes it every 30 seconds. You can put several on one page with
different locations.

### Options (data attributes)

| Attribute      | Description                                                        |
| -------------- | ----------------------------------------------------------------- |
| `data-locator` | Maidenhead grid locator, e.g. `JO21WA` (4- or 6-character).       |
| `data-lat`     | Latitude in decimal degrees (north positive). Use with `data-lon`.|
| `data-lon`     | Longitude in decimal degrees (east positive). Use with `data-lat`.|
| `data-label`   | Optional heading label. Defaults to the locator or the lat/lon.   |

`data-locator` takes precedence over `data-lat`/`data-lon` if both are present.

### Theming

Override any of the CSS custom properties to match your site:

```css
.moon-status-widget{
  --msw-accent:#e2954a;
  --msw-card:#fffdf7;
}
```

Available properties: `--msw-accent`, `--msw-ink`, `--msw-muted`, `--msw-border`,
`--msw-card`, `--msw-above`, `--msw-below`. A dark-mode palette is applied
automatically via `prefers-color-scheme`.

## How it works

The Moon's position and phase are computed with a vendored SunCalc build. The
displayed **elevation** already includes atmospheric refraction and the
topocentric (parallax) correction, so at 0° it matches the geometric horizon
well enough for EME planning. **Moonrise/moonset** are the times the Moon
crosses that horizon for your location; if the Moon never sets or never rises on
a given day, both show `—`.

Grid locators are converted to the latitude/longitude of the square's centre
(6-character locators resolve to the subsquare centre).

## License

- Widget code (`moon-widget.js`, `moon-widget.css`, `index.html`): **MIT** —
  see [LICENSE](LICENSE).
- `suncalc.js` is a vendored build derived from SunCalc by Vladimir Agafonkin,
  distributed under the **BSD 2-Clause License** — see [NOTICE](NOTICE).

73 de DL6ZG / ON6ZG
