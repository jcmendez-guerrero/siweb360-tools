---
name: siweb360-auctions
description: Siweb360 / Sygna Auctions API through the siweb-auctions MCP server. Use for subastas, lotes, remates (hammer prices), compradores, cedentes/vendedores, facturación de compradores, liquidación de cedentes, suplidos, REBU or the auctions accounting settings.
---

# Auctions (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

Base path `/api/public/auctions`. Documented status codes: 400 invalid input, 401 token, 403 plan document limit, 404, and 409 conflict (already invoiced, or `external_invoice_id` reused).

## Tools

| Tool                                                               | Request                                                                    | Entry                | What                                                                           |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------ |
| `get-auctions`                                                     | `GET /auctions`                                                            | siweb-auctions       | List auctions                                                                  |
| `pst-auctions`                                                     | `POST /auctions`                                                           | siweb-auctions-write | Create auction                                                                 |
| `get-auctions-by-id`                                               | `GET /auctions/{id}`                                                       | siweb-auctions       | Auction details                                                                |
| `get-auctions-by-auction-id-participants`                          | `GET /auctions/{auctionId}/participants`                                   | siweb-auctions       | List participants (Participants)                                               |
| `pst-auctions-by-auction-id-participants-batch`                    | `POST /auctions/{auctionId}/participants/batch`                            | siweb-auctions-write | Import participants in bulk (Participants)                                     |
| `get-auctions-by-auction-id-lots`                                  | `GET /auctions/{auctionId}/lots`                                           | siweb-auctions       | List lots (Lots)                                                               |
| `pst-auctions-by-auction-id-lots`                                  | `POST /auctions/{auctionId}/lots`                                          | siweb-auctions-write | Create lot (Lots)                                                              |
| `put-auctions-by-auction-id-lots-by-lot-id`                        | `PUT /auctions/{auctionId}/lots/{lotId}`                                   | siweb-auctions-write | Update lot (Lots)                                                              |
| `pst-auctions-by-auction-id-lots-batch`                            | `POST /auctions/{auctionId}/lots/batch`                                    | siweb-auctions-write | Import lots in bulk (Lots)                                                     |
| `pst-auctions-by-auction-id-results`                               | `POST /auctions/{auctionId}/results`                                       | siweb-auctions-write | Import results (Results)                                                       |
| `pst-auctions-by-auction-id-participants-recompute-totals`         | `POST /auctions/{auctionId}/participants/recompute-totals`                 | siweb-auctions-write | Recompute buyer totals from lots (Invoicing)                                   |
| `pst-auctions-by-auction-id-participants-invoice-batch`            | `POST /auctions/{auctionId}/participants/invoice/batch`                    | siweb-auctions-write | Invoice all buyers (one invoice each) (Invoicing)                              |
| `pst-auctions-by-auction-id-participants-invoice`                  | `POST /auctions/{auctionId}/participants/invoice`                          | siweb-auctions-write | Invoice a single buyer (by reference) (Invoicing)                              |
| `pst-actns-by-actn-id-prtcpnts-by-prtcpnt-id-invc`                 | `POST /auctions/{auctionId}/participants/{participantId}/invoice`          | siweb-auctions-write | Invoice a single buyer (by participant ID) (Invoicing)                         |
| `get-actns-by-actn-id-prtcpnts-by-prtcpnt-id-invc`                 | `GET /auctions/{auctionId}/participants/{participantId}/invoice`           | siweb-auctions       | Get a buyer's invoice (Invoicing)                                              |
| `pst-auctions-buyer-invoices`                                      | `POST /auctions/buyer-invoices`                                            | siweb-auctions-write | Create a buyer invoice (with or without an auction) (Invoicing)                |
| `get-auctions-buyer-invoices`                                      | `GET /auctions/buyer-invoices`                                             | siweb-auctions       | List buyer invoices (Invoicing)                                                |
| `pst-auctions-buyer-invoices-by-id-cancel`                         | `POST /auctions/buyer-invoices/{id}/cancel`                                | siweb-auctions-write | Cancel a buyer invoice and release the buyer (Invoicing)                       |
| `get-auctions-buyer-invoices-adoptable`                            | `GET /auctions/buyer-invoices/adoptable`                                   | siweb-auctions       | List invoices that can be reclassified (Invoicing)                             |
| `pst-auctions-buyer-invoices-adopt`                                | `POST /auctions/buyer-invoices/adopt`                                      | siweb-auctions-write | Apply the module's accounting to invoices (Invoicing)                          |
| `pst-auctions-seller-docs`                                         | `POST /auctions/seller-documents`                                          | siweb-auctions-write | Create seller invoice (purchase + commission invoice + PDF) (Seller documents) |
| `get-auctions-seller-docs`                                         | `GET /auctions/seller-documents`                                           | siweb-auctions       | List seller documents (Seller documents)                                       |
| `get-auctions-seller-docs-by-id`                                   | `GET /auctions/seller-documents/{id}`                                      | siweb-auctions       | Get seller document (Seller documents)                                         |
| `pst-auctions-seller-docs-by-id-cancel`                            | `POST /auctions/seller-documents/{id}/cancel`                              | siweb-auctions-write | Cancel a seller document and release the seller (Seller documents)             |
| `pst-auctions-by-auction-id-sellers-recompute-totals`              | `POST /auctions/{auctionId}/sellers/recompute-totals`                      | siweb-auctions-write | Recompute seller totals from lots (Seller documents)                           |
| `get-actns-by-actn-id-sllrs-by-prtcpnt-id-sllr-invc-prvw`          | `GET /auctions/{auctionId}/sellers/{participantId}/seller-invoice/preview` | siweb-auctions       | Preview a seller invoice (Seller documents)                                    |
| `pst-auctions-by-auction-id-sellers-seller-invoice`                | `POST /auctions/{auctionId}/sellers/seller-invoice`                        | siweb-auctions-write | Invoice one seller (Seller documents)                                          |
| `pst-actns-by-actn-id-sllrs-by-prtcpnt-id-sllr-invc`               | `POST /auctions/{auctionId}/sellers/{participantId}/seller-invoice`        | siweb-auctions-write | Invoice one seller by participant ID (Seller documents)                        |
| `get-actns-by-actn-id-sllrs-by-prtcpnt-id-sllr-invc`               | `GET /auctions/{auctionId}/sellers/{participantId}/seller-invoice`         | siweb-auctions       | Get the seller invoice of a seller (Seller documents)                          |
| `pst-auctions-by-auction-id-sellers-seller-invoice-batch`          | `POST /auctions/{auctionId}/sellers/seller-invoice/batch`                  | siweb-auctions-write | Invoice several sellers (Seller documents)                                     |
| `get-auctions-by-auction-id-lots-by-lot-id-seller-invoice-preview` | `GET /auctions/{auctionId}/lots/{lotId}/seller-invoice/preview`            | siweb-auctions       | Preview the seller invoice of a single lot (Seller documents)                  |
| `pst-auctions-seller-docs-by-id-emit`                              | `POST /auctions/seller-documents/{id}/emit`                                | siweb-auctions-write | Make both documents final (Seller documents)                                   |
| `get-auctions-seller-docs-by-id-settlement`                        | `GET /auctions/seller-documents/{id}/settlement`                           | siweb-auctions       | Preview the settlement (Seller documents)                                      |
| `pst-auctions-seller-docs-by-id-settle`                            | `POST /auctions/seller-documents/{id}/settle`                              | siweb-auctions-write | Settle: offset and pay the net (Seller documents)                              |
| `get-auctions-settings-accounting`                                 | `GET /auctions/settings/accounting`                                        | siweb-auctions       | Get the accounting settings (Accounting settings)                              |
| `put-auctions-settings-accounting`                                 | `PUT /auctions/settings/accounting`                                        | siweb-auctions-write | Update the accounting settings (Accounting settings)                           |

## Recommended flow (from the spec)

1. Create the auction and import participants (buyers and sellers). Existing contacts are reused by tax ID or name; new ones are created as Cliente (buyer) or Proveedor (seller). `bidder_number` / `external_id` are only filled in if they were empty.
2. Import lots (batch for full catalogs), then results (hammer prices), matched by `numero_lote` or `codigo_externo`.
3. `POST /participants/recompute-totals`, or send buyer totals in the participants import.
4. `POST /participants/invoice/batch` (one invoice per buyer), or invoice buyers one by one.
5. Consignors: create seller documents (a purchase, a commission invoice and a combined PDF), then `/emit`, then `/settle`, in that order.

## Buyer invoices

- **Aggregated** (`/participants/…/invoice`): one per buyer. It has a hammer-price line (`sold_items_sum`) at 0% VAT and a commission line at `iva_comision_pct` (21% by default). A second call returns 409.
- **Explicit** (`POST /buyer-invoices`): you send every line; a buyer can have as many as needed.
- Both are created as drafts (`borrador`). Issue, pay or email them with the ERP invoice tools using `factura_id` (see `siweb360-facturas`, needs `siweb-erp-write`).
- **Cancel** (`buyer-invoices/{id}/cancel`) deletes a draft, or issues a credit note if already issued. Either way it releases the buyer and lots. It is the only way to undo an aggregated invoice.
- Line `naturaleza`: `suplido` (0% VAT, third-party account 555), `comision` (the VAT you send, 705), `propio_general` (700), `propio_rebu` (margin scheme; needs `coste_adquisicion`, VAT forced to 21%, so `total ≠ subtotal + iva_amount`). Unknown values return 400 `NATURALEZA_DESCONOCIDA`. A `cuenta_contable` on a line always wins.

## Seller (consignor) documents

- One call creates the purchase (no VAT when the seller is a private person), the commission invoice, and one combined PDF. If the PDF fails, the documents still exist and `pdf_generado: false`.
- Link with `auction_id` + `participant_id`, `bidder_number` or `external_id`. A second settlement of the same seller returns 409 `ALREADY_SETTLED`, unless you send `allow_multiple: true` with `lot_ids`. `/sellers/seller-invoice` always returns 409 on a second call.
- Consignors with no Spanish tax ID: an `id_otro_*` document is carried into the commission invoice and printed on the PDF.
- Paying: `/emit` makes both documents final, then `/settle` offsets the commission and pays the net in one treasury movement. A negative net returns `NEGATIVE_NET`. Once paid, `/cancel` returns 409 `ALREADY_PAID`.

## Accounting settings and lots

- With `lote_como_suplido` on, the hammer price goes to `cuenta_suplido` (for example 555) and stays out of the taxable base, VAT ledger, Modelo 303 and Veri*Factu (art. 78.Tres.3º LIVA). The consignor purchase goes to the same account instead of 600, and the commission to `cuenta_comision` (for example 705).
- Lot `origen`: `cedente` (default; goes through the consignor settlement) or `propio` with `regimen_venta` `general` or `rebu`. A seller invoice on an own lot returns 400 `LOTE_PROPIO`. Changing `origen`, `regimen_venta` or `coste_adquisicion` on an invoiced lot returns 400 `LOTE_YA_FACTURADO`. A REBU lot without `coste_adquisicion` returns 400 `REBU_SIN_COSTE`.
- Account codes: digits only. Sygna uses 10-digit codes (`55500001` → `5550000001`); short codes such as 705 also resolve.

## Gotchas

- **REBU + Veri\*Factu is not production ready** (the spec says so): margin lines are reported with the full base. Warn the user before using `propio_rebu` or `regimen_venta: 'rebu'` with Veri*Factu enabled.
- Documents created here are drafts. The consignor purchase is posted to accounting in Sygna, not through the API.
- **(unverified)** what `buyer-invoices/adopt` does beyond "apply the module's accounting to invoices". Read `adoptable` first and ask before adopting.
