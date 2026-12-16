---
name: siweb360-inventario
description: Siweb360 / Sygna inventory through the siweb-erp MCP server. Use for inventario, stock, existencias, almacén, producto, variante, lote, caducidad, código de barras/EAN, precio, coste, proveedor de producto or movimientos de stock.
---

# Inventario (Siweb360 / Sygna)

General rules (token, 1,000 requests/hour, `{ success, data }` envelope, inferred schemas, confirm every write): see the `siweb360` skill. The Entry column says which server has each tool; `siweb-verifactu` exists only if the user added it.

## Tools

| Tool                                                   | Request                                                 | Entry           | What                                               |
| ------------------------------------------------------ | ------------------------------------------------------- | --------------- | -------------------------------------------------- |
| `get-inventory-products`                               | `GET /inventory/products`                               | siweb-erp       | Listar productos                                   |
| `get-inventory-products-by-id`                         | `GET /inventory/products/{id}`                          | siweb-erp       | Obtener un producto                                |
| `get-inventory-variants`                               | `GET /inventory/variants`                               | siweb-erp       | Listar variantes con stock                         |
| `get-inventory-variants-by-id`                         | `GET /inventory/variants/{id}`                          | siweb-erp       | Obtener una variante                               |
| `get-inventory-variants-by-id-stock`                   | `GET /inventory/variants/{id}/stock`                    | siweb-erp       | Stock de una variante                              |
| `get-inventory-variants-by-id-lots`                    | `GET /inventory/variants/{id}/lots`                     | siweb-erp       | Lotes de una variante                              |
| `get-inventory-stock-low`                              | `GET /inventory/stock/low`                              | siweb-erp       | Stock bajo mínimo                                  |
| `get-inventory-warehouses`                             | `GET /inventory/warehouses`                             | siweb-erp       | Listar almacenes                                   |
| `pst-inventory-stock-adjustments`                      | `POST /inventory/stock/adjustments`                     | siweb-erp-write | Ajustar stock                                      |
| `pst-inventory-stock-transfers`                        | `POST /inventory/stock/transfers`                       | siweb-erp-write | Transferir stock                                   |
| `pst-inventory-stock-infinite`                         | `POST /inventory/stock/infinite`                        | siweb-erp-write | Stock ilimitado                                    |
| `put-inventory-variants-by-id-pricing`                 | `PUT /inventory/variants/{id}/pricing`                  | siweb-erp-write | Actualizar precio y coste de variante              |
| `get-inventory-variants-by-id-barcodes`                | `GET /inventory/variants/{id}/barcodes`                 | siweb-erp       | Listar los códigos de barras (EAN) de una variante |
| `pst-inventory-variants-by-id-barcodes`                | `POST /inventory/variants/{id}/barcodes`                | siweb-erp-write | Añadir un código de barras                         |
| `put-inventory-variants-by-id-barcode`                 | `PUT /inventory/variants/{id}/barcode`                  | siweb-erp-write | Fijar el código de barras (EAN) principal          |
| `put-inventory-variants-by-id-barcodes-by-barcode-id`  | `PUT /inventory/variants/{id}/barcodes/{barcode_id}`    | siweb-erp-write | Actualizar un código de barras                     |
| `del-inventory-variants-by-id-barcodes-by-barcode-id`  | `DELETE /inventory/variants/{id}/barcodes/{barcode_id}` | siweb-erp-write | Borrar un código de barras                         |
| `get-inventory-products-by-id-suppliers`               | `GET /inventory/products/{id}/suppliers`                | siweb-erp       | Proveedores del producto                           |
| `put-inventory-products-by-id-suppliers-by-contact-id` | `PUT /inventory/products/{id}/suppliers/{contact_id}`   | siweb-erp-write | Actualizar coste de proveedor                      |
| `get-inventory-movements`                              | `GET /inventory/movements`                              | siweb-erp       | Historial de movimientos de stock                  |
| `get-inventory-variants-by-id-movements`               | `GET /inventory/variants/{id}/movements`                | siweb-erp       | Historial de movimientos de una variante           |

## Model (from the spec)

- Stock always lives on **variants**. A product without variations has one default variant. Products list only active parent records and carry no stock.
- Creating or editing products, variants and warehouses is done in the app, not through the API.
- Amounts are in **cents** (`price_cents`, `cost_cents`, `purchase_cost_cents`), with up to 2 decimals of a cent.
- Unlimited stock shows as `total_on_hand = null` and `is_infinite_stock = true`.

## How to use

- "How much X do we have?": `get-inventory-variants` (`search`, `warehouse_id`, `with_stock`, `low_stock`, `out_of_stock`), then `get-inventory-variants-by-id-stock` for the breakdown by warehouse, location and lot.
- Reorder list: `get-inventory-stock-low` (below the reorder point, per warehouse).
- Warehouse IDs: `get-inventory-warehouses`.
- History: `get-inventory-movements` (newest first; `quantity` positive for in, negative for out).
- Suppliers and purchase cost belong to the **product**, so use the variant's `product_id`.

## Writes (from the spec)

- Adjust: `mode="delta"` (default) adds or subtracts `quantity`. `mode="set"` sets the final stock; no movement is created if nothing changes. Returns 409 on unlimited stock.
- Transfer moves units between warehouses, or between locations in one warehouse.
- Unlimited stock: `action="set"` needs `warehouse_id`. `action="clear"` removes it in **all** warehouses of the variant.
- Pricing: omitted fields don't change. With a single variant, the cost is also saved on the parent product.
- Barcodes: each EAN is a row, and one is primary (`is_primary`). `put-inventory-variants-by-id-barcode` is the sync shortcut: it replaces or creates the primary. Codes are normalised (spaces and dashes removed) and unique per company; a code already on another variant returns 409. Several barcode routes also accept POST.
- Supplier cost: links the supplier if it wasn't linked yet. `purchase_cost_cents=null` clears the cost.
