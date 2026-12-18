# FromBoard Delivery

Landing page for a (fictional) service that delivers purchases from the USA, Europe and Asia to Moldova.

**Live demo:** https://olegturbo.github.io/Delivery/

## Features

- **Delivery calculator** — region, real weight and parcel volume; the price uses the bigger of real and volumetric weight
- Header, hero and calculator are built with JavaScript; texts, prices and exchange rates come from JSON (`headerText.json`, `deliveryInfo.json`)
- Reviews slider loaded from `reviews.json` (2 cards on desktop, 1 on phones, arrows and dots)
- Document gallery in a popup: next / previous, keyboard arrows, `Esc` to close
- Question form with validation
- Responsive layout with a mobile menu

## Tech

HTML, CSS (Grid, Flexbox, media queries), JavaScript (DOM, `fetch`, JSON).

## Run locally

`fetch` needs a web server (it does not work from `file://`):

```bash
python3 -m http.server 8000
```

> The forms are a demo: they validate and show a confirmation. To receive requests,
> connect Formspree or a Telegram bot. Two of the four reviews are sample texts.
