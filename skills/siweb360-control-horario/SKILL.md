---
name: siweb360-control-horario
description: Siweb360 / Sygna time tracking (read-only) through the siweb-erp MCP server. Use for control horario, fichar, fichaje, quién está trabajando, horas trabajadas, descansos, ausencias, bajas, vacaciones, saldo de vacaciones, festivos or jornada.
---

# Control horario (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                                       | Request                                    | Entry     | What                                   |
| ------------------------------------------ | ------------------------------------------ | --------- | -------------------------------------- |
| `get-time-tracking-employees`              | `GET /time-tracking/employees`             | siweb-erp | Listar empleados (control horario)     |
| `get-time-tracking-employees-by-id`        | `GET /time-tracking/employees/{id}`        | siweb-erp | Obtener un empleado (control horario)  |
| `get-time-tracking-employees-by-id-status` | `GET /time-tracking/employees/{id}/status` | siweb-erp | Estado de fichaje de un empleado       |
| `get-time-tracking-status`                 | `GET /time-tracking/status`                | siweb-erp | Estado de fichaje de toda la plantilla |
| `get-time-tracking-time-entries`           | `GET /time-tracking/time-entries`          | siweb-erp | Listar fichajes                        |
| `get-time-tracking-time-entries-by-id`     | `GET /time-tracking/time-entries/{id}`     | siweb-erp | Obtener un fichaje                     |
| `get-time-tracking-summ`                   | `GET /time-tracking/summary`               | siweb-erp | Resumen de horas por empleado          |
| `get-time-tracking-absences`               | `GET /time-tracking/absences`              | siweb-erp | Listar ausencias                       |
| `get-time-tracking-vacations`              | `GET /time-tracking/vacations`             | siweb-erp | Listar vacaciones                      |
| `get-time-tracking-vacations-balance`      | `GET /time-tracking/vacations/balance`     | siweb-erp | Saldo de vacaciones por empleado       |
| `get-time-tracking-holidays`               | `GET /time-tracking/holidays`              | siweb-erp | Festivos de la empresa                 |
| `get-time-tracking-settings`               | `GET /time-tracking/settings`              | siweb-erp | Configuración y catálogos              |

**Read-only:** the API cannot clock in or out, close a workday or approve absences. Those are done in Sygna.

## How to use

- "Who is working right now?": `get-time-tracking-status` gives one row per employee plus a count by state (working, on a break, at lunch, absent, finished, not clocked in). For one person, use `get-time-tracking-employees-by-id-status`. Both take `fecha` and `timezone`.
- Hours per employee: `get-time-tracking-summ` (the summary). It adds up **closed** entries; open ones are counted in `fichajes_abiertos` and do not inflate the total. Without dates it covers the current month up to today.
- Raw entries: `get-time-tracking-time-entries` (`employee_id`, dates, `abiertos`, `es_manual`, `include_events` for breaks and lunch).
- Vacations: `get-time-tracking-vacations-balance` (total, used, pending approval and available days, for a `year`). Pending days are counted with each employee's schedule and the company holidays.
- Absences of any type: `get-time-tracking-absences`. `get-time-tracking-vacations` is the same list, limited to types that use up vacation days.
- Allowed enum values (entry states, event types, vacation types, absence states) are in `get-time-tracking-settings`; read it before filtering by `estado` or `tipo`.

## Gotchas

- Pass `timezone` (for example `Europe/Madrid`) for "now" questions. **(unverified)** the default time zone.
- The docs have no response example for `time-entries/{id}` or `vacations`; those schemas are assumed from similar endpoints.
- This is employee personal data. Only fetch what the user asks for.
