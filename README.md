# Shipment information page

The shared "where is my parcel" page for shipments the SS Shopping platform generates. Every store links to it;
GitHub Pages serves it from the `main` branch's root folder.

## Link

`https://ssyazilim.github.io/shipment-information-page/?api=<backend host>&id=<shipment.orderId>`

- `api`: the store backend's host, e.g. `api.example.com`. `localhost` and `127.0.0.1` are called over `http`,
  every other host over `https`.
- `id`: the shipment's own order id (24 hex characters).

The page calls `GET /api/public/order/<id>`, which answers the recipient masked. Without parameters it shows sample
data.

## Styles

`styles.css` is built from `src/input.css` and committed. After changing classes in `index.html` or `app.js`:

```bash
npm install
npm run build
```
