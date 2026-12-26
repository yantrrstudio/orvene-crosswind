# Orvène — Crosswind

A standalone concept store for a fictional Marseille fashion house. The collection, runway, commission process and order flow are demonstrations. All photography was generated for this project.

Live demo: https://orvene-crosswind.vercel.app/

## Preview

Open `dist/index.html` directly, or serve `dist` with a static file server. For a local server, run the following from the extracted folder.

```sh
python3 -m http.server 8080 --directory dist
```

Then open http://localhost:8080/ in a browser. All fonts, imagery and scripts are local. Browser storage availability varies when opening files directly.

## Development

Use Node 20 or newer and npm.

```sh
npm ci
npm run build
```

The source is in `src/`. Edit the catalog and size data in `src/pieces.js`. The build bundles the React storefront and copies licensed fonts and notices. Optimized product photography under `dist/media` is part of the source package. Keep that directory when rebuilding.

## Behavior

The collection is available at `#/shop`. Filter by category or size, then select a piece to see the back, an outfit and fit details. The interactive rack at `#/rail` supports pointer dragging, tap and swipe, arrow keys, Home, End and Enter. Escape closes the current dialog. Motion respects the operating system's reduced-motion preference.

The bag stores identifiers, quantities, sizes and length choices in the current browser. The demonstration checkout only calculates a sample total and clears the bag. No payment, order, email or customer database is connected. Commission entries live in memory until completion, navigation away or a reload. Use sample information.

This is a static design concept. Live inventory, accounts, fulfillment, transactional email, payment providers and a production commerce backend are outside this build.

## Notices

Original Yantrr Studio materials are made available for portfolio inspection under LICENSE. The garment rail incorporates an adaptation of [DHxWhy’s Product Rail Gallery](https://21st.dev/@dhxwhy/components/product-rail-gallery), which is MIT-licensed. See NOTICE.txt, LICENSES/PRODUCT-RAIL-MIT.txt and dist/licenses.txt for applicable third-party license notices. The inspection license does not restrict separately licensed third-party portions.
