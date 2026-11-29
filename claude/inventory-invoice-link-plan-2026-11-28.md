# Inventory: invoice-linked stock plan (PLAN ONLY, NOTHING BUILT)

Status: plan validated by Fabian 2026-11-28 ET with decisions D-a to D-d and two build-level clarifications. Step 1 (migration plus backend, dark) awaits Fabian's separate Go. No migration, no deploy, no switch.

## Intent
Invoices post automatic stock issues for driven items. Switch: INVENTORY_INVOICE_LINK_ENABLED, default OFF. Requires INVENTORY_ENABLED on.

## Decisions (Fabian)
| ID | Decision |
|---|---|
| L-D1 | Flag on inv items linked to products, admin only, default OFF. Custom lines never drive stock. |
| L-D2 | Phased quotes: full quantity deducts at the first phase invoice. Later phases post nothing. |
| L-D3 | Invoice never blocks on stock. Short stock or unmappable unit posts the invoice and records a visible exception. Stock failure never rolls back the invoice. |
| L-D4 | Cancellation auto-reverses the driven issue. If refused, cancellation completes and an exception is recorded. |
| L-D5 | Automatic issues carry the source invoice (source_type invoice, source_id invoice id). |
| L-D6 | Invoice creation only. Conduces are not linked. |
| Ruling 1 | Delete reverses the driven issue. If refused, delete refuses with INVENTORY_INVOICE_DELETE_BLOCKED (409), directing the admin to cancel. |
| Ruling 2 | Driven item's stock_unit governs. Line unit is a conflict check only, judged after mapping. Pie against Ft is a match and posts. Lb against Ft conflicts into an exception. |
| Ruling 3 | No retroactive posting, ever. |
| D-a | Hidden lines (print_on_pdf false) drive stock. |
| D-b | Switch OFF: cancel and delete still reverse existing automatic issues. The switch gates new postings only. |
| D-c | A driven item cannot be lot-tracked (CHECK under the flag). Coils stay on manual salidas in v1. An automatic lot rule (for example FIFO) is a future decision. |
| D-d | Exceptions are admin only. |
| Build 1 | Automatic issues use the same valuation function as manual issues, including the full-drain rule (issue of entire on-hand takes the full stored value, no residue). |

## Schema (additive)
- inv_items.drives_invoice_stock boolean NOT NULL DEFAULT false. CHECK: when true, product_id not null, tracks_lots false, is_active true.
- Partial unique index on inv_items(product_id) WHERE drives_invoice_stock.
- Table inv_stock_exceptions: id, invoice_id, invoice_line_id (nullable), item_id (nullable), reason_code, detail, created_at, resolved_at, resolved_by, resolution_note, resolution_movement_id. RLS on.
- Migration 2026-11-29_invoice_link.sql with guarded rollback. SQL rollback available until the first flag is set true; afterwards the switch is the rollback.

## Posting rules
- Eligible: invoice line with product_id whose product has a driven item.
- Quantity: invoice line quantity. PHASED: full quote quantity on the first phase only.
- Unit: item stock_unit; conflict check per Ruling 2.
- Valuation: weighted average via the shared function (Build 1). Value rounded to 2 decimals, stored on the line.
- All or nothing per line. Short stock: exception INVENTORY_STOCK_SHORT. No negative stock.
- Same item on several lines: cumulative under item lock, item-id order.
- Lock order: quote, then items.

## Conversion hook
- FULL: inside convert_quote_to_invoice, after insert, before commit (about line 1574).
- PHASED: inside _convert_phased, only on the quote's first phase (minimum phase_order).
- Stock posting in its own SAVEPOINT. On failure, roll back that savepoint; write the exception in an inner savepoint.
- Invoice and NCF always commit.

## Cancellation and delete
- Cancel: hook in update_invoice_status on move to Cancelled. Reverse each non-voided automatic issue via void_movement, actor system:invoice-cancel. Refusal: exception, cancel completes.
- Delete: same reversal inside the delete transaction. Refusal: INVENTORY_INVOICE_DELETE_BLOCKED, whole delete rolls back.

## Exceptions surface
- Invoice detail panel "Excepciones de stock" (admin).
- Inventario page: open count and list (admin).
- Resolution: manual correction through the existing movement flow, then resolve with the movement id.

## Registered codes (new)
INVENTORY_INVOICE_DELETE_BLOCKED, INVENTORY_EXCEPTION_NOT_FOUND, INVENTORY_EXCEPTION_ALREADY_RESOLVED, INVENTORY_UNIT_CONFLICT, INVENTORY_STOCK_SHORT (exception reason codes), INVENTORY_FLAG_REQUIRES_PRODUCT, INVENTORY_FLAG_REQUIRES_NON_LOT.

## Build steps (each on its own Go)
| Step | Scope | Switch |
|---|---|---|
| 1 | Migration, backend posting, cancel and delete hooks, exceptions, tests | Dark |
| 2 | Frontend: flag control (admin), exceptions panel, gate probes | Dark |
| 3 | Switch on, live test on a practice quote | ON, separate Go |

## Tests (Step 1)
- Eligible line posts; custom line does not; unit conflict and short stock become exceptions; no partial posting.
- Phased: first phase full quantity; later phases nothing.
- Cancel: reversal at stored values; second cancel posts nothing; refused reversal leaves cancel complete with exception.
- Delete: refused reversal blocks delete with registered code.
- Fiscal isolation: NCF, totals, fiscal tables hash-identical before and after.
- Switch OFF: invoice output identical; no movement written; cancel and delete still reverse existing issues (D-b).
- No retroactive posting.
- Full-drain: issue of entire on-hand leaves zero value.

## Risks
- Hook inside conversion transaction: a bug there could affect invoice creation. Mitigated by savepoints and the dark default.
- Cumulative same-item lines and concurrent invoices: lock order must hold.
- Unit mapping coverage: census shows most product lines have no unit (76 of 80) and most products have no unit (125 of 127). Driven item unit governs, so coverage risk is limited to mapping of line units used only as a conflict check.
- Rollback: SQL rollback closes at the first flag set true.

## Assumptions
- Quote and invoice totals and NCF paths unchanged by this module.
- Only admins set the flag; the flag is the only route to automatic posting.
