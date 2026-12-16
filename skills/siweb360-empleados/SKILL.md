---
name: siweb360-empleados
description: Siweb360 / Sygna HR employee list through the siweb-erp MCP server. Use for empleados, plantilla, departamento, puesto or tipo de contrato. For clocking, hours or vacations use siweb360-control-horario instead.
---

# Empleados (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool            | Request          | Entry     | What             |
| --------------- | ---------------- | --------- | ---------------- |
| `get-employees` | `GET /employees` | siweb-erp | Listar empleados |

## How to use

- One read-only list. It filters by `activo`, `contract_type`, `departamento`, `puesto`, `fecha_alta_desde/hasta`, `salario_min/max`, `search` and `limit`.
- The API has no create, edit or detail operation for HR employees.

## Gotchas

- This is personal data (RGPD), including salary. Fetch it only when the user asks, and don't repeat salaries unless asked.
- Control horario has its own employee list (`get-time-tracking-employees`). **(unverified)** whether the two share IDs.
