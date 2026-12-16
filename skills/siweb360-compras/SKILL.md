---
name: siweb360-compras
description: Siweb360 / Sygna purchases (supplier invoices, delivery notes and tickets) through the siweb-erp MCP server. Use for a compra, factura recibida, factura de proveedor, gasto or albarán de proveedor.
---

# Compras (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                  | Request                  | Entry           | What              |
| --------------------- | ------------------------ | --------------- | ----------------- |
| `pst-purchases`       | `POST /purchases`        | siweb-erp-write | Crear compra      |
| `get-purchases`       | `GET /purchases`         | siweb-erp       | Listar compras    |
| `get-purchases-by-id` | `GET /purchases/{id}`    | siweb-erp       | Obtener compra    |
| `put-purchases-by-id` | `PUT /purchases/{id}`    | siweb-erp-write | Actualizar compra |
| `del-purchases-by-id` | `DELETE /purchases/{id}` | siweb-erp-write | Eliminar compra   |

## How to use

- `get-purchases` is paginated and filters by `estado_documento`, `estado_pago`, `tipo_documento`, `contact_id`, `regimen_fiscal`, `fecha_desde/hasta` and `search`.
- `get-purchases-by-id` returns all lines.

## Rules from the spec

- Totals (base, taxes, surcharge, withholdings, total) are always computed on the server from the lines. Don't send totals.
- Only **draft** purchases can be edited or deleted. A posted purchase, or one with payments, is locked. Sending lines on edit replaces all of them.
- Registering payments and posting to accounting are **not available** through the API; they are done in the Sygna interface.
- The supplier is resolved by `contact_id`, a matching CIF, or the `proveedor_*` fields. Creating the contact automatically is opt-in with `crear_proveedor`.
