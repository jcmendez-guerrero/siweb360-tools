---
name: siweb360-contactos
description: Siweb360 / Sygna contacts (clientes, proveedores, leads) through the siweb-erp MCP server. Use to find, read, create or edit a contacto, cliente or proveedor, or to look up a NIF/CIF, email or phone in Sygna.
---

# Contactos (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                 | Request              | Entry           | What                    |
| -------------------- | -------------------- | --------------- | ----------------------- |
| `get-contacts`       | `GET /contacts`      | siweb-erp       | Listar contactos        |
| `pst-contacts`       | `POST /contacts`     | siweb-erp-write | Crear contacto          |
| `get-contacts-by-id` | `GET /contacts/{id}` | siweb-erp       | Obtener contacto por ID |
| `put-contacts-by-id` | `PUT /contacts/{id}` | siweb-erp-write | Editar contacto         |

## How to use

- Find before you act: `get-contacts` with `search` (plus `tipo`, `activo`, `ciudad`, `provincia`, `sector`, `fecha_alta_desde/hasta`, `limit`). Then `get-contacts-by-id`.
- The detail includes emails, phones, recent invoices and pending tasks.
- Other domains take a `contact_id` (budgets, delivery notes, invoices, purchases, auctions). Resolve it here first.

## Rules from the spec

- Create makes a client, supplier or lead and returns its ID.
- Edit is a semantic PATCH: only the fields you send change. Email and phone are synced to the contact's email and phone lists.
- A contact without a Spanish NIF uses `id_otro_codigo` + `id_otro_tipo` + `id_otro_pais` (passport, foreign ID). If the contact has a NIF (`cif`), the NIF wins.
- There is no delete operation for contacts.

## Gotchas

- Budgets, delivery notes and invoices can create a contact automatically from a CIF. Search first to avoid duplicates.
