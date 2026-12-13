# ERP (`siweb-erp`)

Everything below comes from `openapi/siweb360.yaml` (v1.4.0). Items marked **(unverified)** are not stated in the spec, or the inferred schemas cannot confirm them.
All paths start with `/api/public/`. The default entry exposes only GET operations; write operations are listed so you can tell the user what the opt-in `siweb-erp-write` entry would allow.

## Read workflows (default)
| Question | Tools (GET) | Useful filters |
|---|---|---|
| Find a client or supplier | `contacts`, `contacts/{id}` | `search`, `tipo`, `activo`, `ciudad`, `provincia`, `sector` |
| Budgets (presupuestos) | `budgets`, `budgets/{id}` | `estado`, `cliente_id` (no pagination params) |
| Delivery notes (albaranes) | `delivery-notes`, `delivery-notes/{id}` | `estado`, `fecha_desde/hasta`, `contact_id`, `page`, `limit` |
| Invoices (facturas) | `invoices`, `invoices/{id}`, `invoices/{id}/pdf` | `estado`, `fecha_desde/hasta`, `limit` |
| Purchases (compras) | `purchases`, `purchases/{id}` | `estado_documento`, `estado_pago`, `tipo_documento`, `regimen_fiscal`, dates |
| Stock | `inventory/variants`, `variants/{id}/stock`, `inventory/stock/low`, `inventory/warehouses` | `warehouse_id`, `low_stock`, `out_of_stock`, `with_stock` |
| Stock history | `inventory/movements`, `variants/{id}/movements`, `variants/{id}/lots` | `reason`, `reference_type`, `date_from/to` |
| Who is clocked in (fichajes) | `time-tracking/status`, `employees/{id}/status` | `fecha`, `timezone`, `estado` |
| Hours, absences, vacations | `time-tracking/summary`, `time-entries`, `absences`, `vacations`, `vacations/balance`, `holidays` | `employee_id`, dates, `year` |
| Accounting and reports | `accounting/entries`, `reports/profit-loss`, `reports/balance-sheet` | `cuenta_codigo`, `fecha_desde/hasta`, `fecha` |
| Tickets | `tickets`, `tickets/{id}` | `estado`, dates, `search` |

## Rules stated in the spec
- **Inventario:** stock always lives on **variants**; a product with no variations has one default variant. Creating or editing products, variants and warehouses is done in the app, not through the API. Prices are filtered in cents (`price_min_cents`, `price_max_cents`).
- **Control horario:** read-only through the API. Clocking in or out, closing a workday and approving absences are done in Sygna.
- **Compras:** totals are always computed on the server from the lines. Only **draft** purchases can be edited or deleted; a posted purchase, or one with registered payments, is locked. Registering payments and posting to accounting are **not exposed** by the API. The supplier is resolved by `contact_id`, a matching CIF, or the `proveedor_*` fields; creating the contact automatically is opt-in via `crear_proveedor`.
- **Facturas / Presupuestos:** PUT and DELETE are documented for **drafts** ("borrador"). Issue (`/issue`), rectify (`/rectify`), payment, share and send-email are separate POST actions. Budgets and delivery notes can be converted to invoices (`/convert-to-invoice`).
- **Tickets:** creating a ticket can optionally send it to VeriFactu. `POST /api/verifactu-external/quick-ticket` (tag Tickets, outside `/api/public/`) uses the `x-verifactu-api-key` header instead of the Bearer token. It lives only in the opt-in `siweb-verifactu` entry.

## Gotchas
- Pagination varies by endpoint: some take `page` + `limit`, some only `limit` (`contacts`, `invoices`, `tickets`), and `budgets` takes neither. **(unverified)** default page sizes.
- `invoices/{id}/pdf` returns `application/pdf`. **(unverified)** how well the MCP generator passes binary content back; prefer the invoice detail for data.
- `employees` exposes HR data, including salary filters (`salario_min/max`). Treat it as personal data (RGPD) and only fetch it when asked.
- Two employee lists exist: `employees` (HR, tag Empleados) and `time-tracking/employees` (time tracking). **(unverified)** whether they share IDs.
- Report and status endpoints take `fecha` / `timezone`; state the date range you used in the answer.
