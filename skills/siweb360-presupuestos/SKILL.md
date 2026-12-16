---
name: siweb360-presupuestos
description: Siweb360 / Sygna budgets and quotes through the siweb-erp MCP server. Use for a presupuesto, cotización or oferta, to list, read, create, accept, reject or convert one into a factura.
---

# Presupuestos (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                                   | Request                                 | Entry           | What                             |
| -------------------------------------- | --------------------------------------- | --------------- | -------------------------------- |
| `get-budgets`                          | `GET /budgets`                          | siweb-erp       | Listar presupuestos              |
| `pst-budgets`                          | `POST /budgets`                         | siweb-erp-write | Crear presupuesto                |
| `get-budgets-by-id`                    | `GET /budgets/{id}`                     | siweb-erp       | Obtener presupuesto por ID       |
| `put-budgets-by-id`                    | `PUT /budgets/{id}`                     | siweb-erp-write | Editar presupuesto en borrador   |
| `pst-budgets-by-id-accept`             | `POST /budgets/{id}/accept`             | siweb-erp-write | Aceptar presupuesto              |
| `pst-budgets-by-id-reject`             | `POST /budgets/{id}/reject`             | siweb-erp-write | Rechazar presupuesto             |
| `pst-budgets-by-id-convert-to-invoice` | `POST /budgets/{id}/convert-to-invoice` | siweb-erp-write | Convertir presupuesto en factura |

## How to use

- `get-budgets` filters only by `estado` and `cliente_id`. It has no pagination or date parameters, so filter by state.
- `get-budgets-by-id` returns the budget with all its lines.

## Lifecycle (from the spec)

1. Create: the document number is assigned automatically. Without `contact_id`, send `cliente_nombre` and `cliente_cif`; the client is created if the CIF does not exist.
2. Edit only while in draft. Accepted, rejected or converted budgets cannot be edited. Sending `items` replaces all lines and recalculates totals.
3. Accept (only from draft or sent) or reject (the reason is added to the notes).
4. Convert an **accepted** budget to invoice. The budget is marked converted and the invoice is created as a **draft**. Issue it with `pst-invoices-by-id-issue` (see `siweb360-facturas`) to give it an official number.

## Gotchas

- There is no delete operation for budgets.
- **(unverified)** the exact `estado` values; read one budget first and reuse what it returns.
