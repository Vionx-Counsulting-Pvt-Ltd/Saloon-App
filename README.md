# Salon App

A salon booking platform: a customer mobile app and a salon module for the ERP (desktop / admin).

- **`mobile/`** – the working customer app (demo build with sample data). **[Open the app](https://vionx-counsulting-pvt-ltd.github.io/Saloon-App/)**, or see [mobile/README.md](mobile/README.md) to run it.
- **`design/`** – UI designs for the app and the ERP salon module. The ERP module is design only so far.

All names, prices, figures, offer codes and review text in the screens are sample data. Salon names, addresses and suppliers are bracketed placeholders.

## Previews

These are the original purple and teal designs. The app now uses the pink design.

### Customer mobile app

![Home, Salons, Salon details, Book appointment](previews/mobile-1-booking-flow.png)
![Review & pay, My bookings, Offers, Rewards](previews/mobile-2-pay-bookings-offers-rewards.png)
![Notifications, Profile, Edit profile, Favourites](previews/mobile-3-notifications-profile-favourites.png)

### ERP salon module

![Dashboard, Appointments calendar](previews/erp-1-dashboard-appointments.png)
![Customers & loyalty, Services & pricing](previews/erp-2-customers-services.png)
![Staff & commissions, Inventory](previews/erp-3-staff-inventory.png)
![Offers & marketing, Reviews & tiers](previews/erp-4-marketing-reviews.png)

## Screens

### Customer mobile app (390 × 844)

| Screen | File |
| --- | --- |
| Home | `design/Main.dc.html` |
| Salons (search, tier filters) | `design/Salons.dc.html` |
| Salon details | `design/SalonDetail.dc.html` |
| Book appointment (services, stylist, date and time, parking) | `design/Booking.dc.html` |
| Review & pay | `design/Payment.dc.html` |
| My bookings (upcoming, past, review) | `design/Appointments.dc.html` |
| Offers | `design/Offers.dc.html` |
| Rewards | `design/Rewards.dc.html` |
| Notifications | `design/Notifications.dc.html` |
| Profile | `design/Profile.dc.html` |
| Edit profile | `design/EditProfile.dc.html` |
| Favourites | `design/Favourites.dc.html` |

Booking flow: Home → Salons → Salon details → Book appointment → Review & pay → My bookings.

### ERP salon module (desktop, fluid width)

| Page | File |
| --- | --- |
| Dashboard | `design/ERP-Salon-Dashboard.dc.html` |
| Appointments calendar | `design/ERP-Appointments.dc.html` |
| Customers & loyalty | `design/ERP-Customers.dc.html` |
| Services & pricing | `design/ERP-Services.dc.html` |
| Staff & commissions | `design/ERP-Staff.dc.html` |
| Inventory | `design/ERP-Inventory.dc.html` |
| Offers & marketing | `design/ERP-Marketing.dc.html` |
| Reviews & tiers | `design/ERP-Reviews.dc.html` |

## Design tokens

| Token | Value |
| --- | --- |
| Primary purple | `#4B2A7B` |
| Deep purple | `#33195A` |
| Accent teal | `#2EC4B6` |
| Teal for text on light | `#0E7C74` |
| Muted text | `#5E5670` |
| Background | `#FAF8FC` (mobile), `#F6F4FA` (ERP) |
| Card border | `#ECE6F3` |
| Headings | Playfair Display 700 |
| Body | Inter 400–700 |

## About the files

- `design/*.dc.html` are the source of each screen, with layout and styles inline. They were made on a Claude design canvas and depend on its runtime (`support.js`), so they do not render when opened directly from this repository. Use the previews above to view the screens, or read the files for exact markup, sizes and colours.
- `design/canvas.json` is the canvas layout (screen positions and pages).
- `assets/illustrations/*.svg` are the illustrations used in place of photos. In the screen files they are referenced by canvas upload URLs (`/_blob/...`).
- `previews/*.png` are screenshots of the screens, with file-name labels added above each one.
