# Analog Tomorrow

*The future, as we remember it.*

A retro electronics storefront built with React, JavaScript, Material UI, HTML and CSS. Browse the [local shop](http://127.0.0.1:5173/), explore the hardware archive, or go straight to the [PhoneWave](http://127.0.0.1:5173/#product/phonewave) in the Future Gadget Lab.

## Run the frontend

Use Node.js 24 and npm. On the original development machine, run `export PATH="$PWD/.tools/node/bin:$PATH"` from the repository root to use the local Node installation. That directory is ignored by Git. On a fresh clone, use a regular Node installation.

From the repository root, run the following commands.

```sh
cd SourceCode/frontend
npm install
npm run dev -- --host 127.0.0.1
```

Open the URL Vite prints. Fonts and product images are bundled locally.

## Demo

Search for a product, save it with the heart, adjust the quantity and add it to the cart. Check out with fictional delivery details. The order appears in order history and the remaining stock decreases.

This frontend demo stores cart contents, saved IDs and order snapshots under `analog-tomorrow:demo-v1` in the current browser's local storage. It discards the delivery form values. It never takes payment. To rehearse with fresh stock, use a new private browsing session.

## Verification

From `SourceCode/frontend`, run the following commands. Browser tests use an installed Google Chrome and a temporary local server on port 4173.

```sh
npm test
npm run build
npm run test:browser
```

## Catalogue images

The catalogue uses sample prices, descriptions and inventory. Redistribution permissions for supplied images have not been verified.
