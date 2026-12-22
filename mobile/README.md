# Saloon App (mobile)

Customer booking app for Android, iPhone and the browser, built with Expo (React Native) and TypeScript.

**This is a demo build.** It runs on sample salons, prices and stylists, and everything is stored on the device. No payment is taken and no booking reaches a salon.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run web
```

For a phone, run `npm start` and scan the QR code with the Expo Go app. The phone and computer must be on the same Wi-Fi, and Expo Go must support the Expo version in `package.json`.

Demo login: `nimali@example.com` / `demo1234`, or create your own account, or browse as a guest.

## What works

- Log in, sign up, guest browsing, log out; you stay logged in after closing the app
- Salon search with tier and service filters, salon details, favourites
- Booking: services, stylist, date and time, parking, with clashes and closing time checked
- Promo codes, loyalty points, price totals
- Reschedule, cancel (up to 3 hours before), review, book again
- Rewards, notifications inside the app, profile editing

## Needed before launch

- **Server and ERP connection.** `src/lib/catalog.ts` (salons, services), `src/lib/store.tsx` (bookings, profile) and `src/lib/auth.ts` (accounts) are the files to replace with calls to the ERP.
- **Real login.** Accounts exist only on the device. Password reset and mobile verification need a server.
- **Real payments.** Card and LankaQR are placeholders.
- **Tier perks.** Gold and Platinum perks are sample text and are not applied to prices.
- **App ID.** Replace `com.example.saloonapp` in `app.json` before building for the stores.

## Code layout

- `src/app/` – one file per screen
- `src/components/` – shared interface parts
- `src/lib/` – prices, time slots, loyalty, accounts, storage

## Checks

```bash
npm run typecheck
npm test
npm run lint
```

## Client preview link

The browser version is hosted on GitHub Pages from the `gh-pages` branch:

- Main (pink): https://vionx-counsulting-pvt-ltd.github.io/Saloon-App/
- Earlier purple version: https://vionx-counsulting-pvt-ltd.github.io/Saloon-App/purple/

To update both, run `npm run build:pages`, then replace the contents of the `gh-pages` branch with `dist-pages/`, including the hidden `.nojekyll` file.

Colours and fonts for both are in `src/lib/theme.ts`. The pink home, explore, welcome and login screens have their own layouts (`src/components/rose`, `src/app/welcome.tsx`, `src/components/AuthPage.tsx`). To run the purple version locally, set `EXPO_PUBLIC_THEME=purple`.
