---
name: siweb360-contabilidad
description: Siweb360 / Sygna accounting journal through the siweb-erp MCP server. Use for contabilidad, asientos, libro diario, cuenta contable or apuntes.
---

# Contabilidad (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                     | Request                   | Entry     | What                      |
| ------------------------ | ------------------------- | --------- | ------------------------- |
| `get-accounting-entries` | `GET /accounting/entries` | siweb-erp | Listar asientos contables |

## How to use

- One read-only list of journal entries. It filters by `cuenta_codigo` and `fecha_desde/hasta`. Always pass a date range.
- Entries are not created through the API. Issuing an invoice creates its entry (see `siweb360-facturas`), and purchases are posted from the Sygna interface.
- For P&L or a balance sheet, use `siweb360-informes`.

## Gotchas

- **(unverified)** the account code format for `cuenta_codigo`. The Auctions docs say Sygna uses 10-digit codes (`5550000001`) and that short codes also resolve; that may hold here too.
