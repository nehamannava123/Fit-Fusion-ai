# LOOM — Virtual Fitting Room

An online clothing store demo with:

- **A product catalog** (tops, bottoms, dresses, outerwear, footwear, accessories)
- **A Try-On Studio** — upload your own photo (or use the built-in mannequin) and layer garments on top of it. Drag each layer to reposition it, and use the scale/rotation sliders to fit it.
- **An AI Style Assistant** — a rule-based recommendation engine that scores every accessory against your chosen outfit using colour-harmony theory (analogous/complementary hues), shared occasion tags (casual/business/formal/party/sport), and garment-to-accessory pairing conventions, then explains *why* each suggestion works.

No external image assets or API keys are required — every garment/accessory is rendered as an inline SVG silhouette generated from code, so the app runs fully offline once dependencies are installed.

## Requirements

- [Node.js](https://nodejs.org) 18 or later (includes npm)

## Run it

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

## Project structure

```
loom/
├── backend/
│   ├── server.js        Express server + API routes
│   ├── recommend.js      AI Style Assistant scoring engine
│   └── data/products.json
├── public/
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── shapes.js     SVG garment/accessory silhouette generator
│       ├── app.js        Catalog, filters, cart, view switching
│       ├── tryon.js       Virtual try-on canvas (drag/scale/rotate layers)
│       └── recommend.js   Calls the recommendation API and renders results
└── package.json
```

## API

- `GET /api/products` — all products (optional `?category=` filter)
- `GET /api/products/:id` — a single product
- `POST /api/recommend` — body `{ "productIds": ["dress-001", ...] }`, returns the top 5 accessory recommendations with scores and reasons

## Notes

- This is a demo: checkout doesn't process real payments, and the cart resets on page reload (no database is wired up).
- To swap in real product photography, replace the SVG rendering in `shapes.js` / `tryon.js` with `<img>` tags pointing at your own image files, and add a real cutout/segmentation step if you want photo-realistic try-on.
