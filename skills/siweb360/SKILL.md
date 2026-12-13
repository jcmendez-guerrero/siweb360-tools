---
name: siweb360
description: Query the Siweb360 / Sygna ERP and Auctions API through the siweb-erp and siweb-auctions MCP servers. Use when the user asks about Siweb360 or Sygna data, such as invoices, budgets, delivery notes, purchases, contacts, stock, time tracking or auctions. Spanish triggers include factura, presupuesto, albarán, compra, contacto, cliente, proveedor, inventario, stock, almacén, fichar, fichaje, control horario, vacaciones, asiento, balance, ticket, VeriFactu, subasta, lote, comprador and cedente.
---

# Siweb360 / Sygna API (unofficial)

Read-only by default. `siweb-erp` (41 tools) and `siweb-auctions` (14 tools) expose only GET operations.
Write tools exist only if the user added the opt-in entries `siweb-erp-write`, `siweb-auctions-write` or `siweb-verifactu`.

## Before answering
- Pick the server by domain. ERP covers Contactos, Presupuestos, Albaranes, Facturas, Compras, Inventario, Tickets, Control horario, Empleados, Contabilidad and Informes. Auctions covers subastas, participantes, lotes, facturación and liquidación de cedentes.
- Find IDs with a list tool first (for example `get-contacts` or `get-auctions`), then call the detail tool.
- Responses come as `{ "success": true, "data": ... }`. The response schemas were **inferred from published examples**: if a field is missing or differs, trust the live response and say so.
- The rate limit is 1,000 requests per hour. Filter on the server (dates, `estado`, `search`) instead of paging through everything.
- 401 means the token is missing or invalid (`SIWEB360_API_TOKEN`). Never ask the user to paste a token into the chat.

## Writes (only if a write entry is configured)
- Confirm every write with the user first. Issuing invoices, rectifying them, registering payments, sending emails, VeriFactu and auction settlements have fiscal or external effects and are hard to undo.
- `postVerifactuExternalQuickTicket` creates a VeriFactu tax record. It uses the separate `x-verifactu-api-key`.

## Details
- ERP workflows and gotchas: [references/erp.md](references/erp.md)
- Auctions workflows and gotchas: [references/auctions.md](references/auctions.md)
