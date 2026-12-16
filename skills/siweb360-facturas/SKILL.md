---
name: siweb360-facturas
description: Siweb360 / Sygna sales invoices through the siweb-erp MCP server. Use for a factura, factura rectificativa, cobro or pago de factura, PDF, envío por email, enlace compartible or Veri*Factu on invoices.
---

# Facturas (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                            | Request                          | Entry           | What                        |
| ------------------------------- | -------------------------------- | --------------- | --------------------------- |
| `pst-invoices`                  | `POST /invoices`                 | siweb-erp-write | Crear nueva factura         |
| `get-invoices`                  | `GET /invoices`                  | siweb-erp       | Listar facturas             |
| `get-invoices-by-id`            | `GET /invoices/{id}`             | siweb-erp       | Obtener factura por ID      |
| `put-invoices-by-id`            | `PUT /invoices/{id}`             | siweb-erp-write | Editar factura borrador     |
| `del-invoices-by-id`            | `DELETE /invoices/{id}`          | siweb-erp-write | Eliminar factura borrador   |
| `pst-invoices-by-id-issue`      | `POST /invoices/{id}/issue`      | siweb-erp-write | Emitir factura              |
| `pst-invoices-by-id-rectify`    | `POST /invoices/{id}/rectify`    | siweb-erp-write | Crear factura rectificativa |
| `pst-invoices-by-id-payment`    | `POST /invoices/{id}/payment`    | siweb-erp-write | Registrar pago              |
| `pst-invoices-by-id-share`      | `POST /invoices/{id}/share`      | siweb-erp-write | Crear URL compartible       |
| `get-invoices-by-id-pdf`        | `GET /invoices/{id}/pdf`         | siweb-erp       | Descargar PDF de factura    |
| `pst-invoices-by-id-send-email` | `POST /invoices/{id}/send-email` | siweb-erp-write | Enviar factura por email    |

## How to use

- `get-invoices` filters by `estado`, `fecha_desde/hasta` and `limit`, and returns totals. `get-invoices-by-id` includes the lines.
- `get-invoices-by-id-pdf` returns binary `application/pdf` (`language` parameter). **(unverified)** how well the MCP server passes a PDF back; prefer the detail for data.

## Lifecycle (from the spec)

1. **Create:** totals (subtotal, discount, VAT, total) are computed from the lines. Client: `cliente_*` fields or `contact_id`; a missing client is created. Series: `invoice_series_id`, `serie_nombre` or `serie_prefijo`.
   - **Veri\*Factu:** if the company has it active with an API key, creating the invoice also sends it to Veri*Factu unless you pass `skip_verifactu`. If sending fails, the invoice is still created; check the `verifactu` object in the response.
2. **Edit / delete:** only drafts without a fiscal hash. Issued invoices cannot be edited (anti-fraud law RD 1007/2023). Sending `items` replaces the lines.
3. **Issue:** draft only. It assigns the final number, generates the fiscal hash and creates the accounting entry. It cannot be undone; correct it with a **rectify**, which marks the original `rectificada` and creates a linked corrective invoice.
4. **Payment:** issued invoices only. When payments reach the total, the invoice becomes `pagada`.
5. **Send by email:** generates and attaches the PDF. A draft moves to `enviado`.
6. **Share:** creates a public read-only link that needs **no authentication**. It also works on drafts and shows the final document once issued.

## Gotchas

- Issue, rectify, payment, email, share and Veri*Factu have fiscal or external effects. Confirm with the user and say which invoice and amount.
- Budgets and delivery notes convert into **draft** invoices; they still need `issue`.
