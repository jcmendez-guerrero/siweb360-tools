---
name: siweb360-tickets
description: Siweb360 / Sygna sales tickets (simplified invoices) and Veri*Factu quick tickets through the siweb-erp MCP server. Use for a ticket, ticket de venta, factura simplificada, estado Pagado/Pendiente/Cancelado or a Veri*Factu QR.
---

# Tickets (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                                  | Request                                     | Entry           | What                           |
| ------------------------------------- | ------------------------------------------- | --------------- | ------------------------------ |
| `get-tickets`                         | `GET /tickets`                              | siweb-erp       | Listar tickets                 |
| `pst-tickets`                         | `POST /tickets`                             | siweb-erp-write | Crear ticket                   |
| `get-tickets-by-id`                   | `GET /tickets/{id}`                         | siweb-erp       | Obtener ticket                 |
| `del-tickets-by-id`                   | `DELETE /tickets/{id}`                      | siweb-erp-write | Eliminar ticket                |
| `put-tickets-by-id-status`            | `PUT /tickets/{id}/status`                  | siweb-erp-write | Actualizar estado del ticket   |
| `pst-verifactu-external-quick-ticket` | `POST /api/verifactu-external/quick-ticket` | siweb-verifactu | Crear Quick Ticket (VeriFactu) |

## How to use

- `get-tickets` filters by `estado`, `fecha_desde/hasta`, `search` and `limit`, and includes summary totals and Veri*Factu status.
- `get-tickets-by-id` returns lines, tax breakdown, Veri*Factu info and QR data when available.

## Two ways to create (from the spec)

- `pst-tickets` (`siweb-erp-write`): records a ticket in Sygna **without** sending it to Veri*Factu.
- `pst-verifactu-external-quick-ticket` (`siweb-verifactu`): creates the ticket **and sends it to Veri\*Factu**, returning the QR. It uses the `x-verifactu-api-key` header (Configuración → VeriFactu), **not** the Sygna token. It creates a tax record: confirm amount and VAT with the user first.
- Both take a simple mode (one amount with global VAT) or a detailed mode (an `items` array with VAT per line).

## Rules from the spec

- Status values: `Pagado`, `Pendiente`, `Cancelado`.
- Delete is permanent, and tickets already sent to Veri*Factu cannot be deleted; set them to `Cancelado` instead.
