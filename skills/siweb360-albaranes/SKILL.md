---
name: siweb360-albaranes
description: Siweb360 / Sygna delivery notes through the siweb-erp MCP server. Use for an albarán or nota de entrega, to list, read, create, edit, change status, delete or convert one into a factura.
---

# Albaranes (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                                          | Request                                        | Entry           | What                        |
| --------------------------------------------- | ---------------------------------------------- | --------------- | --------------------------- |
| `get-delivery-notes`                          | `GET /delivery-notes`                          | siweb-erp       | Listar albaranes            |
| `pst-delivery-notes`                          | `POST /delivery-notes`                         | siweb-erp-write | Crear albarán               |
| `get-delivery-notes-by-id`                    | `GET /delivery-notes/{id}`                     | siweb-erp       | Obtener albarán             |
| `put-delivery-notes-by-id`                    | `PUT /delivery-notes/{id}`                     | siweb-erp-write | Editar albarán              |
| `del-delivery-notes-by-id`                    | `DELETE /delivery-notes/{id}`                  | siweb-erp-write | Eliminar albarán            |
| `put-delivery-notes-by-id-status`             | `PUT /delivery-notes/{id}/status`              | siweb-erp-write | Cambiar estado del albarán  |
| `pst-delivery-notes-by-id-convert-to-invoice` | `POST /delivery-notes/{id}/convert-to-invoice` | siweb-erp-write | Convertir albarán a factura |

## How to use

- `get-delivery-notes` is paginated (`page`, `limit`) and filters by `estado`, `fecha_desde/hasta`, `search` and `contact_id`.
- `get-delivery-notes-by-id` returns the note with its lines.

## Lifecycle (from the spec)

- Create: the number is assigned automatically. Without `contact_id`, send `cliente_nombre` + `cliente_cif`. An existing CIF links that client; otherwise one is created.
- Edit while `draft` or `sent`. Sending `items` replaces the lines and recalculates totals.
- Status transitions: `draft` → `sent` / `delivered` / `cancelled`; `sent` → `delivered` / `cancelled`; `delivered` → `converted` / `cancelled`. `converted` and `cancelled` are final.
- Convert to invoice only from `delivered`. It copies data and lines into a **draft** invoice and marks the note `converted`. Issue the invoice with `pst-invoices-by-id-issue`.
- Delete is a soft delete, allowed only in `draft` or `cancelled`.
