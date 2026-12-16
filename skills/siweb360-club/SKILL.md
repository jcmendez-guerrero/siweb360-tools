---
name: siweb360-club
description: Siweb360 / Sygna Club API (sports clubs) through the siweb-club MCP server. Use for reservas, pistas, clases, disponibilidad, huecos libres, monedero, puntos de fidelización, bonos, tarjetas regalo, prepagos, membresías, abonos or créditos de un jugador o socio.
---

# Club (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                           | Request                                      | Entry            | What                                          |
| ------------------------------ | -------------------------------------------- | ---------------- | --------------------------------------------- |
| `lst-reservation-svcs`         | `GET /reservations/services`                 | siweb-club       | List bookable services (Reservations)         |
| `get-reservation-svc`          | `GET /reservations/services/{id}`            | siweb-club       | Get a service (Reservations)                  |
| `lst-reservation-resrcs`       | `GET /reservations/resources`                | siweb-club       | List courts (Reservations)                    |
| `get-reservation-availability` | `GET /reservations/availability`             | siweb-club       | Get free slots (Reservations)                 |
| `lst-reservations`             | `GET /reservations`                          | siweb-club       | List bookings (Reservations)                  |
| `crt-reservation`              | `POST /reservations`                         | siweb-club-write | Create a booking (Reservations)               |
| `get-reservation`              | `GET /reservations/{id}`                     | siweb-club       | Get a booking (Reservations)                  |
| `cancel-reservation`           | `POST /reservations/{id}/cancel`             | siweb-club-write | Cancel a booking (Reservations)               |
| `get-wallet`                   | `GET /wallet/{contactId}`                    | siweb-club       | Get a player's wallet (Wallet)                |
| `get-loyalty-cfg`              | `GET /loyalty/config`                        | siweb-club       | Get the programme settings (Loyalty points)   |
| `lst-loyalty-members`          | `GET /loyalty/members`                       | siweb-club       | List enrolled members (Loyalty points)        |
| `enrol-loyalty-member`         | `POST /loyalty/members`                      | siweb-club-write | Enrol a member (Loyalty points)               |
| `get-loyalty-member`           | `GET /loyalty/members/{contactId}`           | siweb-club       | Get a member's balance (Loyalty points)       |
| `get-loyalty-member-movements` | `GET /loyalty/members/{contactId}/movements` | siweb-club       | Get a member's point history (Loyalty points) |
| `lst-vouchers`                 | `GET /vouchers`                              | siweb-club       | List vouchers (Vouchers)                      |
| `get-voucher`                  | `GET /vouchers/{code}`                       | siweb-club       | Get a voucher (Vouchers)                      |
| `get-voucher-movements`        | `GET /vouchers/{code}/movements`             | siweb-club       | Get a voucher's movements (Vouchers)          |
| `lst-membership-plans`         | `GET /memberships/plans`                     | siweb-club       | List membership plans (Memberships)           |
| `lst-memberships`              | `GET /memberships/members`                   | siweb-club       | List members (Memberships)                    |
| `get-membership`               | `GET /memberships/members/{membershipId}`    | siweb-club       | Get a membership (Memberships)                |

Tool names don't always show the method: `crt-reservation`, `cancel-reservation` and `enrol-loyalty-member` are the three writes (`siweb-club-write`).

## Identifying a player (from the spec)

- Every balance hangs off a Sygna `contact_id`. Sygna does not store the external platform's player ID.
- Resolve the contact with the contacts tools (`siweb360-contactos`) first: search by email, or create one with `pst-contacts`.
- A `contact_id` from another company returns 404 `CONTACT_NOT_FOUND`.

## How to use

- "What does this player have?": `get-wallet` returns points, redeemable vouchers and membership credits in one call. Prefer it to three separate calls.
- "Is there a free court?": `get-reservation-availability` needs `service_id` and `from` (YYYY-MM-DD). It already accounts for opening hours, bookings, capacity and lead times. The maximum range is 31 days. Get `service_id` from `lst-reservation-svcs`.
- Bookings: `lst-reservations` defaults to the next 30 days. `get-reservation` on a group class also lists everyone enrolled.
- Loyalty: `get-loyalty-cfg` for the rules, `get-loyalty-member` for one balance, `get-loyalty-member-movements` for the ledger (newest first; positive points earned or refunded, negative redeemed or expired).
- A player's memberships: use `get-wallet`, because a membership only sometimes carries `contact_id`.

## Rules from the spec

- **Modules:** reservations, vouchers and memberships need the club's `bookings` module; loyalty needs `loyalty`. 403 `MODULE_NOT_ENABLED` means the club hasn't contracted it, which is not the same as an empty list. In the wallet, `enabled: false` means the same.
- **Errors carry a stable `code`** next to the HTTP status. Match on the code, not the message.
- **Writes are limited to** booking, cancelling and enrolling in loyalty. Earning or redeeming points, issuing or redeeming vouchers and using membership credits happen in Sygna sales or bookings, not through this API.
- **Booking:** the endpoint branches on the service type. A court rental or private lesson creates one booking; a group class or event enrols the player in that session (creating it if needed). Packs and night stays return `UNSUPPORTED_SERVICE_TYPE`.
- **Notifications are off by default:** no email or SMS goes out unless `send_notifications: true`. Ask the user which they want.
- **Booking errors:** 409 `slot_unavailable` (re-read availability), 409 `no_capacity` (class full), 409 `resource_not_scheduled` (court closed then), 400 `phone_required`, 400 `resource_not_allowed`.
- **Cancel** also cancels child bookings and class enrolments, and returns the membership credit that paid for it to the player's current period.
- **Enrol in loyalty:** by `contact_id`, or find or create the contact from `telefono` + `email`. `terms_accepted` (the member's consent) is mandatory (400 `TERMS_NOT_ACCEPTED`). Enrolling twice returns the existing account.
- `get-loyalty-member` returns `enrolled: false` for a contact who is not in the programme; that is normal, not an error.
- **Points:** `earn_rate` points per euro of taxable base (after discounts, before VAT); each point is worth `point_value` euros; a sale can be covered only up to `max_redeem_percent`. So `estimated_value_cents` in the wallet is indicative.
- **Vouchers** hold money in cents, not sessions. `status` can still say active after expiry: use `is_redeemable`. A `prepayment` tied to a contact can be redeemed only by that contact; a `gift_card` can be handed over. `get-voucher` accepts the printed code or the internal ID.
- **Memberships:** `credits` always refers to the period in force today and is null when no period is open. Payment details are never returned.
