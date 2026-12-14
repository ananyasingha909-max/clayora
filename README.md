# CLAYORA — Crafted by Earth. Shaped by Hands.

A premium pottery & ceramic e-commerce **design concept** — an editorial, luxury ceramic-studio experience rather than a generic online store.

Designed by **Ananya Singha** · Acharya School of Design, Bangalore.

**Live site:** https://kuro-2.github.io/clayora-designing-project/

> This is a design showcase. There is no backend or database — no real orders, payments or personal data are processed. Cart, wishlist and orders are stored only in the visitor's own browser (`localStorage`).

## Pages

| Page | Highlights |
|---|---|
| **Home** | Oversized serif hero, marquee, featured collections, new arrivals, brand story, bestsellers, horizontal editorial gallery, testimonials, newsletter |
| **Shop** | Live search suggestions, category chips, price range, colour / material / type filters, sorting, grid & list views, loading and empty states |
| **Product** | Multi-angle gallery with hover zoom, colours, quantity, pincode delivery estimate, accordions, related pieces |
| **Wishlist** | Save / remove, move to cart, empty state |
| **Cart** | Quantity controls, save for later, undo, coupons, free-shipping progress |
| **Checkout** | Contact, saved addresses, delivery methods, UPI / card (live card preview) / net banking / wallets, validation, order confirmation |
| **Account** | Profile, my orders, order history, tracking timelines, wishlist, saved addresses, settings |
| **About & Contact** | Brand story, craft process, materials, philosophy, studio gallery; validated contact form and FAQ |

Demo coupon codes: `CLAY10` (10% off) and `FIRSTFIRE` (₹300 off).
To start the demo fresh: **Account → Account Settings → Reset demo data**.

## Design

- **Palette:** Warm Taupe `#B9A796` · Sand Beige `#D4C1AA` · Soft Cream `#F3EFE9` · Warm Ivory `#FAF8F4` · Deep Brown `#49382D` · Charcoal `#292722` · Muted Olive `#77765D`
- **Type:** Cormorant Garamond (display) + Manrope (UI & body)
- **Motion:** preloader, page-transition curtain, smooth scrolling (Lenis), word-by-word heading reveals, image unveils, parallax, scroll-driven horizontal gallery, custom cursor, magnetic buttons, fly-to-bag animation
- Fully responsive: desktop, laptop, tablet and mobile

## Run locally

Requires [Node.js](https://nodejs.org/) (no install step, no dependencies).

```bash
node serve.js
```

Then open **http://localhost:5174**. On Windows you can also double-click `start.bat`.

## Structure

```
index.html      App shell (header, overlays, footer)
css/style.css   Design system & all styles
js/data.js      Products, categories and content
js/app.js       Routing, cart, wishlist, search, checkout, animations
serve.js        Tiny static server for local preview
```

## Credits

Product and studio photography from [Pexels](https://www.pexels.com) (free to use under the Pexels license).
