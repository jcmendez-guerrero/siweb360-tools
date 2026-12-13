# Auctions (`siweb-auctions`)

Everything below comes from `openapi/siweb360.yaml` (v1.4.0, the tags starting with "Auctions"). Items marked **(unverified)** are not stated in the spec.
Base path `/api/public/auctions`. Documented status codes are 400 invalid input, 401 token, 403 plan document limit, 404, and 409 conflict (already invoiced, or `external_invoice_id` reused).

## Read workflows (default)
| Question | Tools (GET) |
|---|---|
| List or find auctions | `auctions` (`estado`, `search`, `page`, `limit`), `auctions/{id}` |
| Buyers and sellers | `auctions/{auctionId}/participants` (`rol`) |
| Lots | `auctions/{auctionId}/lots` (`estado`) |
| A buyer's invoice | `auctions/{auctionId}/participants/{participantId}/invoice`, `buyer-invoices` (filter by `auction_id`, `participant_id`, `bidder_number`, `external_id`, `contact_id`, `estado`) |
| Invoices that could be reclassified | `buyer-invoices/adoptable` |
| Seller (consignor) documents | `seller-documents` (`auction_id`, `contact_id`, dates), `seller-documents/{id}` |
| Preview before invoicing a seller | `sellers/{participantId}/seller-invoice/preview`, `lots/{lotId}/seller-invoice/preview` (`iva_comision_pct`) |
| Preview the payout to a consignor | `seller-documents/{id}/settlement` |
| Accounting settings | `settings/accounting` |

## Recommended flow (from the spec; writes need `siweb-auctions-write`)
1. Create the auction and import participants (buyers and sellers). Existing contacts are reused by tax ID or name; new ones are created as Cliente or Proveedor.
2. Import lots (batch for full catalogs), then results (hammer prices), matched by `numero_lote` or `codigo_externo`.
3. `POST /participants/recompute-totals`, or send buyer totals in the participants import.
4. `POST /participants/invoice/batch` (one invoice per buyer), or invoice buyers one by one.
5. Consignors: create seller documents (a purchase, a commission invoice and a combined PDF), then `/emit` and then `/settle`, in that order.

## Rules stated in the spec
- **Aggregated buyer invoice:** one per buyer. It has a hammer-price line (`sold_items_sum`) at 0% VAT and a commission line at `iva_comision_pct` (21% by default). A second call returns 409. It is created as a draft (`borrador`), then issued, paid or emailed with the ERP Invoices API using `factura_id`.
- **Explicit buyer invoices** (`POST /buyer-invoices`): you send every line; a buyer can have as many as needed.
- **Cancel** (`buyer-invoices/{id}/cancel`): deletes a draft, or issues a credit note if the invoice was already issued. Either way it releases the buyer and lots. It is the only supported way to undo an aggregated invoice.
- **Line `naturaleza`:** `suplido` (0% VAT, third-party account 555), `comision` (the VAT you send, 705), `propio_general` (700), `propio_rebu` (margin scheme; needs `coste_adquisicion`, VAT forced to 21%, so `total ≠ subtotal + iva_amount`). Unknown values return 400 `NATURALEZA_DESCONOCIDA`. A `cuenta_contable` on a line always wins.
- **Lot origin:** `cedente` (default; goes through the consignor settlement) or `propio` (with `regimen_venta` `general` or `rebu`). A seller invoice on an own lot returns 400 `LOTE_PROPIO`. Changing `origen`, `regimen_venta` or `coste_adquisicion` on an invoiced lot returns 400 `LOTE_YA_FACTURADO`.
- **Seller documents:** a second settlement of the same seller returns 409 `ALREADY_SETTLED` unless you send `allow_multiple: true` with `lot_ids`. `/sellers/seller-invoice` always returns 409 on a second call. A negative net returns `NEGATIVE_NET`. Once paid, `/cancel` returns 409 `ALREADY_PAID`. If PDF generation fails, the documents still exist and `pdf_generado: false`.
- **`lote_como_suplido`** (settings): the hammer price is booked to `cuenta_suplido` and kept out of the VAT ledger, Modelo 303 and VeriFactu (art. 78.Tres.3º LIVA).
- **Account codes:** digits only. Sygna uses 10-digit codes (`55500001` → `5550000001`); short codes such as 705 also resolve.

## Gotchas
- **REBU + VeriFactu is not production ready** (the spec says so): margin lines are reported with the full base. Warn the user before using `propio_rebu` or `regimen_venta: 'rebu'` with VeriFactu enabled.
- Documents created here are drafts. The consignor purchase is posted to accounting in Sygna, not through the API.
- The spec's tag text says invoices are issued with `POST /api/public/invoices/{id}/issue`, which matches the ERP path. Issuing needs `siweb-erp-write`, not the auctions entry.
- **(unverified)** behaviour of `buyer-invoices/adopt` beyond "apply the module's accounting to invoices"; read `adoptable` first and ask before adopting.
