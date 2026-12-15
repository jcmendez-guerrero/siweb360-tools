---
name: siweb360
description: General rules for the Siweb360 / Sygna API through the siweb-erp, siweb-auctions and siweb-club MCP servers (token, rate limit, read-only default, write safety), and which domain skill to use. Use for any Siweb360 or Sygna request, or when the user asks which data the API exposes.
---

# Siweb360 / Sygna API (unofficial)

Read-only by default. `siweb-erp`, `siweb-auctions` and `siweb-club` expose only GET operations.
Write tools exist only if the user added the opt-in entries `siweb-erp-write`, `siweb-auctions-write`, `siweb-club-write` or `siweb-verifactu`.

## Rules for every domain

- Find IDs with a list tool first, then call the detail tool.
- Responses come as `{ "success": true, "data": ... }`. The response schemas were **inferred from published examples**: if a field is missing or differs, trust the live response and say so.
- The rate limit is 1,000 requests per hour. Filter on the server (dates, `estado`, `search`) instead of paging through everything.
- 401 means the token is missing or invalid (`SIWEB360_API_TOKEN`). Never ask the user to paste a token into the chat.
- Confirm every write with the user first, naming the record and the amount. Issuing invoices, rectifying them, registering payments, sending emails, Veri*Factu and auction settlements have fiscal or external effects and are hard to undo.

## Domain skills

| Domain                                               | Skill                      |
| ---------------------------------------------------- | -------------------------- |
| Contactos (clientes, proveedores)                    | `siweb360-contactos`       |
| Presupuestos                                         | `siweb360-presupuestos`    |
| Albaranes                                            | `siweb360-albaranes`       |
| Empleados (HR list)                                  | `siweb360-empleados`       |
| Facturas                                             | `siweb360-facturas`        |
| Compras                                              | `siweb360-compras`         |
| Inventario                                           | `siweb360-inventario`      |
| Contabilidad                                         | `siweb360-contabilidad`    |
| Informes (PyG, balance)                              | `siweb360-informes`        |
| Tickets, Veri*Factu quick ticket                     | `siweb360-tickets`         |
| Control horario                                      | `siweb360-control-horario` |
| Auctions (subastas)                                  | `siweb360-auctions`        |
| Club (reservas, monedero, puntos, bonos, membresías) | `siweb360-club`            |
