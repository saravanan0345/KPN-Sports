# KPN SPORTS – Premium Cricket Bat E-Commerce Store

Official web storefront and admin dashboard for **KPN SPORTS** (*Power your game. Own the crease.*).

## Features

- **Cinematic Storefront:** Full-screen stadium hero with looping video, cricket animations, featured bats, and collection showcases (*Triple Blade*, *Double Blade*, *Player Edition*).
- **Product Experience:** MRP strikethrough, Offer Price, auto-calculated discount percentage (`% OFF`), stock availability, multi-image left/right slider, zoom/pan, and 360° drag-to-rotate viewer.
- **Cart & WhatsApp Checkout:** Persistent cart (`localStorage`), admin-configurable delivery charges, customer delivery form, and pre-filled WhatsApp order summary (`916381574175`).
- **Admin Dashboard (`/admin`):** Manage products, multiple product images, sections/categories, order statuses, and store settings.

## Tech Stack

- TanStack Start + TanStack Router + TanStack Query
- React + TypeScript + Tailwind CSS v4 + Framer Motion (`motion`)
- Supabase (Database, Auth, Storage)

## Local Development

```sh
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local development server (`http://localhost:8080`)
- `npm run build` — Build client and server bundles
- `npm test` — Run Vitest unit tests
