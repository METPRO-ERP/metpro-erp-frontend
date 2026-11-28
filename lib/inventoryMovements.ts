/**
 * Pure rules for the movement forms (Phase 1, Step 2). The backend re-checks every rule; these stop an
 * obviously wrong entry before the request and put the reason next to the field.
 * Cost is always a typed LINE TOTAL, never price x quantity (I-D4).
 */

import type { InvItem, InvItemInput, InvUnit } from "@/lib/inventoryApi";

const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/;

export type RowErrors = Partial<Record<"item" | "lot" | "quantity" | "total_cost" | "lot_ref" | "weight_lb" | "quote" | "reason" | "sku" | "name" | "kind" | "stock_unit" | "row", string>>;

/** A lot as the item detail returns it. available_quantity is null when the server cannot state it (not exactly one active warehouse). */
export interface PickerLot {
  id: number;
  lot_ref: string;
  available_quantity?: number | null;
}

export const LOT_UNKNOWN_MESSAGE = "No se puede mostrar la existencia de este lote. Seleccione un solo almacén activo para registrar con lote.";

/** Strictly positive, up to 2 decimals. */
export function parsePositive(raw: string): { value: number | null; error?: string } {
  const s = raw.trim();
  if (!TWO_DECIMALS.test(s) || Number(s) <= 0) {
    return { value: null, error: "Indique un valor mayor que cero, con máximo 2 decimales." };
  }
  return { value: Number(s) };
}

/** Signed quantity for an adjustment: direction plus a positive magnitude. Zero is refused. */
export function parseSignedQty(raw: string, direction: "gain" | "loss"): { value: number | null; error?: string } {
  const p = parsePositive(raw);
  if (p.error) return p;
  return { value: direction === "gain" ? p.value : -(p.value as number) };
}

export interface LotFields {
  tracks_lots: boolean;
  lot_ref: string;
  weight_lb: string;
}

/**
 * Lot rule as the API states it (I-D5): a lot item needs a lot reference and a weight in lb; a non-lot item
 * takes neither. Returns the normalized values or the field errors.
 */
export function checkLot(f: LotFields): { lot_ref: string | null; weight_lb: number | null; errors: RowErrors } {
  const errors: RowErrors = {};
  if (!f.tracks_lots) {
    if (f.lot_ref.trim() !== "") errors.lot_ref = "Este artículo no se controla por lote: no indique lote.";
    if (f.weight_lb.trim() !== "") errors.weight_lb = "Este artículo no se controla por lote: no indique peso.";
    return { lot_ref: null, weight_lb: null, errors };
  }
  let lot_ref: string | null = null;
  let weight_lb: number | null = null;
  if (f.lot_ref.trim() === "") errors.lot_ref = "Indique la referencia del lote.";
  else lot_ref = f.lot_ref.trim();
  const w = parsePositive(f.weight_lb);
  if (w.error) errors.weight_lb = "Indique el peso en libras (mayor que cero, máximo 2 decimales).";
  else weight_lb = w.value;
  return { lot_ref, weight_lb, errors };
}

export interface ReceiptRowForm {
  item_id: string;
  quantity: string;
  total_cost: string;
  lot_ref: string;
  weight_lb: string;
}

/** A receipt line carries a typed total paid. Missing or zero cost is refused (no zero-cost layer). */
export function checkReceiptRow(f: ReceiptRowForm, item: InvItem | undefined): { line?: { item_id: number; quantity: number; total_cost: number; lot_ref: string | null; weight_lb: number | null }; errors: RowErrors } {
  const errors: RowErrors = {};
  if (!item) errors.item = "Seleccione el artículo.";
  const q = parsePositive(f.quantity);
  if (q.error) errors.quantity = q.error;
  const c = parsePositive(f.total_cost);
  if (c.error) errors.total_cost = "Indique el costo total pagado (mayor que cero, máximo 2 decimales).";
  const lot = checkLot({ tracks_lots: item?.tracks_lots ?? false, lot_ref: f.lot_ref, weight_lb: f.weight_lb });
  Object.assign(errors, lot.errors);
  if (Object.keys(errors).length > 0 || !item || q.value === null || c.value === null) return { errors };
  return {
    line: { item_id: item.id, quantity: q.value, total_cost: c.value, lot_ref: lot.lot_ref, weight_lb: lot.weight_lb },
    errors,
  };
}

export interface IssueRowForm {
  item_id: string;
  quantity: string;
  lot_id: string;
}

/** Shared lot rule for issue and adjustment lines (I-D5). Returns the lot id to send, or field errors. */
export function checkLotPick(
  lotId: string,
  item: InvItem,
  lot: PickerLot | undefined,
  quantity: number | null,
  capped: boolean,
): { lot_id: number | null; errors: RowErrors } {
  const errors: RowErrors = {};
  if (!item.tracks_lots) {
    if (lotId !== "") errors.lot = "Este artículo no se controla por lote.";
    return { lot_id: null, errors };
  }
  if (lotId === "" || !lot) {
    errors.lot = "Indique el lote de la existencia.";
    return { lot_id: null, errors };
  }
  if (capped && quantity !== null) {
    if (lot.available_quantity === null || lot.available_quantity === undefined) {
      errors.lot = LOT_UNKNOWN_MESSAGE;
    } else if (quantity > lot.available_quantity) {
      errors.quantity = `Supera la existencia del lote (${lot.available_quantity}).`;
    }
  }
  return { lot_id: lot.id, errors };
}

/**
 * Issue line: a lot item must name a lot whose available quantity covers the line (I-D5). A non-lot item names no lot.
 */
export function checkIssueRow(f: IssueRowForm, item: InvItem | undefined, lot?: PickerLot): { line?: { item_id: number; quantity: number; lot_id?: number }; errors: RowErrors } {
  const errors: RowErrors = {};
  if (!item) errors.item = "Seleccione el artículo.";
  const q = parsePositive(f.quantity);
  if (q.error) errors.quantity = q.error;
  let lotId: number | null = null;
  if (item) {
    const pick = checkLotPick(f.lot_id, item, lot, q.value, true);
    lotId = pick.lot_id;
    Object.assign(errors, pick.errors);
  }
  if (Object.keys(errors).length > 0 || !item || q.value === null) return { errors };
  return lotId === null
    ? { line: { item_id: item.id, quantity: q.value }, errors }
    : { line: { item_id: item.id, quantity: q.value, lot_id: lotId }, errors };
}

export function checkIssueHeader(quoteId: string): RowErrors {
  return quoteId.trim() === "" ? { quote: "Seleccione la cotización del trabajo." } : {};
}

export interface AdjustRowForm {
  item_id: string;
  direction: "gain" | "loss";
  quantity: string;
  total_cost: string;
  lot_id: string;
}

/**
 * Gain needs a typed total cost; loss is valued at the average and takes no cost (backend rule).
 * A lot item names a lot; a loss cannot exceed the named lot's available quantity (I-D5). A gain has no cap.
 */
export function checkAdjustRow(f: AdjustRowForm, item: InvItem | undefined, lot?: PickerLot): { line?: { item_id: number; quantity: number; total_cost: number | null; lot_id?: number }; errors: RowErrors } {
  const errors: RowErrors = {};
  if (!item) errors.item = "Seleccione el artículo.";
  const q = parseSignedQty(f.quantity, f.direction);
  if (q.error) errors.quantity = q.error;
  let total: number | null = null;
  if (f.direction === "gain") {
    const c = parsePositive(f.total_cost);
    if (c.error) errors.total_cost = "La entrada por ajuste necesita costo total mayor que cero.";
    else total = c.value;
  } else if (f.total_cost.trim() !== "") {
    errors.total_cost = "La salida por ajuste se valora al costo promedio: no indique costo.";
  }
  let lotId: number | null = null;
  if (item) {
    const magnitude = q.value === null ? null : Math.abs(q.value);
    const pick = checkLotPick(f.lot_id, item, lot, magnitude, f.direction === "loss");
    lotId = pick.lot_id;
    Object.assign(errors, pick.errors);
  }
  if (Object.keys(errors).length > 0 || !item || q.value === null) return { errors };
  return lotId === null
    ? { line: { item_id: item.id, quantity: q.value, total_cost: total }, errors }
    : { line: { item_id: item.id, quantity: q.value, total_cost: total, lot_id: lotId }, errors };
}

export function checkReason(reason: string): RowErrors {
  return reason.trim() === "" ? { reason: "Indique el motivo. Es obligatorio." } : {};
}

export interface OpeningRowForm {
  sku: string;
  name: string;
  kind: string;
  stock_unit: InvUnit | "";
  tracks_lots: boolean;
  standard_length_ft: string;
  quantity: string;
  total_cost: string;
  lot_ref: string;
  weight_lb: string;
}

/**
 * Opening line: cost is REQUIRED on every line (I-D11). A line with no cost cannot be added.
 * Returns the request row when valid.
 */
export function checkOpeningRow(f: OpeningRowForm): { row?: Record<string, unknown>; errors: RowErrors } {
  const errors: RowErrors = {};
  if (f.sku.trim() === "") errors.sku = "Indique el código.";
  if (f.name.trim() === "") errors.name = "Indique el nombre.";
  if (f.kind === "") errors.kind = "Seleccione el tipo.";
  if (f.stock_unit === "") errors.stock_unit = "Seleccione la unidad.";
  const q = parsePositive(f.quantity);
  if (q.error) errors.quantity = q.error;
  const c = parsePositive(f.total_cost);
  if (c.error) errors.total_cost = "El costo total es obligatorio en cada línea de la carga inicial.";
  let length: number | null = null;
  if (f.standard_length_ft.trim() !== "") {
    const l = parsePositive(f.standard_length_ft);
    if (l.error) errors.row = "La longitud estándar debe ser mayor que cero, con máximo 2 decimales.";
    else length = l.value;
  }
  const lot = checkLot({ tracks_lots: f.tracks_lots, lot_ref: f.lot_ref, weight_lb: f.weight_lb });
  Object.assign(errors, lot.errors);
  if (Object.keys(errors).length > 0 || q.value === null || c.value === null) return { errors };
  return {
    row: {
      sku: f.sku.trim(),
      name: f.name.trim(),
      kind: f.kind,
      stock_unit: f.stock_unit,
      tracks_lots: f.tracks_lots,
      standard_length_ft: length,
      quantity: q.value,
      total_cost: c.value,
      lot_ref: lot.lot_ref,
      weight_lb: lot.weight_lb,
    },
    errors,
  };
}

/** Dummy items may not enter the opening batch (backend INVENTORY_OPENING_DUMMY); the UI never offers them. */
export function isDummyBlocked(item: InvItem | undefined): boolean {
  return Boolean(item?.is_dummy);
}

export type { InvItemInput };
