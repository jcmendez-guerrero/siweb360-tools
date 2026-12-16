---
name: siweb360-informes
description: Siweb360 / Sygna financial reports through the siweb-erp MCP server. Use for informes, cuenta de resultados, pérdidas y ganancias (PyG), balance de situación, ingresos, gastos or resultado neto.
---

# Informes (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                        | Request                      | Entry     | What                            |
| --------------------------- | ---------------------------- | --------- | ------------------------------- |
| `get-reports-profit-loss`   | `GET /reports/profit-loss`   | siweb-erp | Informe de Pérdidas y Ganancias |
| `get-reports-balance-sheet` | `GET /reports/balance-sheet` | siweb-erp | Balance de Situación            |

## How to use

- P&L: `get-reports-profit-loss` with `fecha_desde` / `fecha_hasta` returns income, expenses and net result for the period.
- Balance sheet: `get-reports-balance-sheet` with `fecha` returns assets, liabilities and equity at that date.
- Always state the period or date you used in the answer.

## Gotchas

- **(unverified)** behaviour when dates are omitted; pass them explicitly.
- The figures depend on what is posted. Unposted purchases (see `siweb360-compras`) and draft invoices are not in the books yet.
