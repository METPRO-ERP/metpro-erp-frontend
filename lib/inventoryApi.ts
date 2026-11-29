"use client";

/**
 * Inventory (Phase 1, Step 2). Client for the /inventory routes built in backend Step 1.
 * Fail-closed: when the switch is off or the options call fails, the module is hidden.
 * Cost and value fields exist only in admin responses; the UI never renders them for others.
 */

import { api } from "@/lib/api";

export type InvKind = "raw_material" | "consumable";
export type InvUnit = "Ft" | "Lb" | "Unidad";

export const INV_UNITS: ReadonlyArray<{ value: InvUnit; label: string }> = [
  { value: "Ft", label: "Pies (Ft)" },
  { value: "Lb", label: "Libras (Lb)" },
  { value: "Unidad", label: "Unidad" },
];

export const INV_KINDS: ReadonlyArray<{ value: InvKind; label: string }> = [
  { value: "raw_material", label: "Materia prima" },
  { value: "consumable", label: "Consumible" },
];

export interface InvItem {
  id: number;
  sku: string;
  name: string;
  kind: InvKind;
  stock_unit: InvUnit;
  tracks_lots: boolean;
  standard_length_ft: number | null;
  product_id: number | null;
  is_active: boolean;
  is_dummy: boolean;
  /** Invoice-linked stock (Step 2). Absent or false: the item is not driven by invoices. */
  drives_invoice_stock?: boolean;
  notes: string | null;
  on_hand: number;
  /** Admin only. Absent for every other role. */
  on_hand_value?: number;
  /** Admin only. Absent for every other role. */
  average_cost?: number | null;
}

export interface InvWarehouseRow {
  warehouse_id: number;
  code: string;
  name: string;
  on_hand: number;
  on_hand_value?: number;
  average_cost?: number | null;
}

export interface InvLot {
  id: number;
  lot_ref: string;
  weight_lb: number | null;
  entry_quantity: number;
  /** Null when the server cannot state it (not exactly one active warehouse). Never substitute a number. */
  available_quantity?: number | null;
  created_at: string | null;
  /** Admin only. */
  entry_cost?: number;
}

export interface InvItemDetail extends InvItem {
  warehouses: InvWarehouseRow[];
  lots: InvLot[];
}

export interface InvItemsResponse {
  items: InvItem[];
  /** Admin only. Excludes dummy items (I-D14). */
  total_value?: number;
}

export interface InvOptions {
  enabled: boolean;
  units?: InvUnit[];
  kinds?: InvKind[];
  multi_warehouse?: boolean;
  /** Invoice-linked stock switch. False or absent: no link UI is shown. */
  invoice_link?: boolean;
}

export interface InvItemInput {
  sku: string;
  name: string;
  kind: InvKind;
  stock_unit: InvUnit;
  tracks_lots: boolean;
  standard_length_ft: number | null;
  product_id: number | null;
  notes: string | null;
  /** Create only (scope addition, stage 1 ruling): test items for the live test (I-D14). */
  is_dummy?: boolean;
  /** Sent only when the invoice-link switch is on (addendum: refused while off). */
  drives_invoice_stock?: boolean;
}

export interface InvItemPatch {
  name?: string;
  notes?: string | null;
  is_active?: boolean;
  standard_length_ft?: number | null;
  product_id?: number | null;
  /** Sent only when the invoice-link switch is on and the flag actually changes. */
  drives_invoice_stock?: boolean;
}

/** Spanish message for every INVENTORY_* code the API returns (registry in backend core/billing_errors.py). */
const CODE_MESSAGES: Record<string, string> = {
  FEATURE_DISABLED: "El módulo de inventario no está activo.",
  INVENTORY_NO_LINES: "Indique al menos una línea.",
  INVENTORY_QUANTITY_INVALID: "La cantidad debe ser mayor que cero y tener máximo 2 decimales.",
  INVENTORY_ADJUST_QUANTITY_INVALID: "La cantidad del ajuste no puede ser cero y debe tener máximo 2 decimales.",
  INVENTORY_COST_INVALID: "El costo total debe ser mayor que cero y tener máximo 2 decimales.",
  INVENTORY_COST_REQUIRED: "El costo total es obligatorio en esta línea.",
  INVENTORY_COST_NOT_ALLOWED: "Una salida o merma se valora al costo promedio: no indique costo.",
  INVENTORY_DATE_INVALID: "La fecha no puede ser futura.",
  INVENTORY_REASON_REQUIRED: "Indique el motivo.",
  INVENTORY_LOT_REQUIRED: "Este artículo se controla por lote: indique la referencia del lote y el peso en libras.",
  INVENTORY_LOT_NOT_ALLOWED: "Este artículo no se controla por lote: no indique lote ni peso.",
  INVENTORY_LOT_EXISTS: "Ya existe un lote con esa referencia para este artículo.",
  INVENTORY_LOT_NAME_REQUIRED: "Este artículo se controla por lote: indique el lote de la existencia.",
  INVENTORY_LOT_MISMATCH: "El lote indicado no pertenece a este artículo. Seleccione el lote de la lista.",
  INVENTORY_LOT_INSUFFICIENT: "El lote no tiene existencia suficiente para esta operación. No se registró nada.",
  INVENTORY_DUPLICATE_ROW: "Un artículo está repetido en la carga inicial.",
  INVENTORY_ITEM_NOT_FOUND: "Artículo de inventario no encontrado.",
  INVENTORY_ITEM_INACTIVE: "El artículo está inactivo.",
  INVENTORY_ITEM_HAS_STOCK: "El artículo tiene existencia: no se puede desactivar.",
  INVENTORY_SKU_EXISTS: "Ya existe un artículo con ese código.",
  INVENTORY_PRODUCT_NOT_FOUND: "Producto no encontrado.",
  INVENTORY_WAREHOUSE_NOT_FOUND: "Almacén no encontrado o inactivo.",
  INVENTORY_WAREHOUSE_REQUIRED: "Indique el almacén.",
  INVENTORY_QUOTE_NOT_FOUND: "Cotización no encontrada.",
  INVENTORY_PROJECT_NOT_FOUND: "Proyecto no encontrado.",
  INVENTORY_SUPPLIER_NOT_FOUND: "Suplidor no encontrado.",
  INVENTORY_INSUFFICIENT_STOCK: "No hay existencia suficiente.",
  INVENTORY_MOVEMENT_NOT_FOUND: "Movimiento no encontrado.",
  INVENTORY_ALREADY_VOID: "El movimiento ya está anulado.",
  INVENTORY_NOT_VOIDABLE: "Este movimiento no se puede anular. Corrija con un ajuste.",
  INVENTORY_VOID_BREAKS_STOCK: "Anular este movimiento dejaría la existencia o su valor en un estado inválido. Corrija con un ajuste.",
  INVENTORY_OPENING_EXISTS: "La carga inicial de este almacén ya se registró y está cerrada. Corrija con ajustes.",
  INVENTORY_OPENING_DUMMY: "Un artículo de prueba no puede entrar en la carga inicial.",
  INVENTORY_OPENING_MISMATCH: "El código ya existe con otro nombre, tipo, unidad o control de lote.",
  INVENTORY_LENGTH_INVALID: "La longitud estándar debe ser mayor que cero y tener máximo 2 decimales.",
  INVENTORY_ITEM_FIELDS_REQUIRED: "El código y el nombre son obligatorios.",
  INVENTORY_QUOTE_HAS_ISSUES: "Esta cotización tiene material despachado desde inventario y no se puede eliminar.",
  // Invoice-linked stock (Step 2)
  INVENTORY_FLAG_REQUIRES_PRODUCT: "Vincule el artículo a un producto del catálogo para descontarlo por factura.",
  INVENTORY_FLAG_REQUIRES_NON_LOT: "Un artículo con control de lote no se descuenta por factura.",
  INVENTORY_FLAG_REQUIRES_ACTIVE: "Solo un artículo activo se descuenta por factura.",
  INVENTORY_PRODUCT_ALREADY_DRIVEN: "Este producto ya tiene otro artículo que se descuenta por factura. Solo puede haber uno.",
  INVENTORY_PRODUCT_DRIVES_STOCK: "Este producto tiene un artículo que se descuenta por factura. Desmarque ese artículo antes de eliminar el producto.",
  INVENTORY_STOCK_SHORT: "No hay existencia suficiente para la factura.",
  INVENTORY_UNIT_CONFLICT: "La unidad de la línea no corresponde a la unidad del artículo.",
  INVOICE_HAS_STOCK_EXCEPTIONS: "Esta factura tiene excepciones de stock. No se puede eliminar hasta resolverlas.",
  INVENTORY_INVOICE_DELETE_BLOCKED: "No se puede eliminar la factura: no se pudo revertir su salida de inventario.",
  INVENTORY_EXCEPTION_NOT_FOUND: "Excepción de stock no encontrada.",
  INVENTORY_EXCEPTION_ALREADY_RESOLVED: "Esta excepción ya está resuelta.",
  INVENTORY_POSTING_FAILED: "No se pudo registrar la salida de inventario. Intente de nuevo.",
  INVENTORY_REVERSAL_REFUSED: "No se pudo revertir la salida de inventario.",
};

/** Spanish text for one registered refusal code, or null when the code is not an inventory refusal. */
export function inventoryRefusalMessage(code: unknown): string | null {
  return typeof code === "string" && CODE_MESSAGES[code] ? CODE_MESSAGES[code] : null;
}

/** Spanish labels for the stock-exception reason codes (backend inv_stock_exceptions.reason_code). */
export const EXCEPTION_REASON_LABELS: Record<string, string> = {
  INVENTORY_STOCK_SHORT: "Existencia insuficiente",
  INVENTORY_UNIT_CONFLICT: "Unidad no compatible",
  INVENTORY_QUANTITY_INVALID: "Cantidad inválida",
  INVENTORY_POSTING_FAILED: "Falla al registrar la salida",
  INVENTORY_REVERSAL_REFUSED: "Reversión rechazada",
};

export function exceptionReasonLabel(code: string): string {
  return EXCEPTION_REASON_LABELS[code] ?? "Excepción de stock";
}

const FALLBACK = "No se pudo completar la operación de inventario. Intente de nuevo.";

/**
 * Spanish text for any error from an inventory call. A registered INVENTORY_* code maps to its message.
 * Anything unknown gets the generic text, never a raw code, stack or status.
 */
export function inventoryErrorMessage(err: unknown): string {
  const code = (err as { code?: unknown } | null)?.code;
  if (typeof code === "string" && CODE_MESSAGES[code]) return CODE_MESSAGES[code];
  return FALLBACK;
}

export function unitLabel(unit: string): string {
  return INV_UNITS.find((u) => u.value === unit)?.label ?? unit;
}

export function kindLabel(kind: string): string {
  return INV_KINDS.find((k) => k.value === kind)?.label ?? kind;
}

/** Cost and value are shown only when the response carries them (admin). Never inferred. */
export function canShowCost(item: { on_hand_value?: number }): boolean {
  return typeof item.on_hand_value === "number";
}

/**
 * Fail closed: any error or a switch-off answer returns false, and the module stays hidden.
 * The backend is the real guard; this only decides what the UI offers.
 */
export async function getInventoryOptions(): Promise<InvOptions> {
  try {
    const o = (await api.get("/inventory/options")) as InvOptions | null;
    return {
      enabled: o?.enabled === true,
      units: o?.units,
      kinds: o?.kinds,
      multi_warehouse: o?.multi_warehouse,
      invoice_link: o?.invoice_link === true,
    };
  } catch {
    return { enabled: false };
  }
}

export const listInventoryItems = (includeInactive = false): Promise<InvItemsResponse> =>
  api.get(`/inventory/items?include_inactive=${includeInactive ? "true" : "false"}`) as Promise<InvItemsResponse>;

export const getInventoryItem = (id: number): Promise<InvItemDetail> =>
  api.get(`/inventory/items/${id}`) as Promise<InvItemDetail>;

export const createInventoryItem = (body: InvItemInput): Promise<InvItem> =>
  api.post("/inventory/items", body) as Promise<InvItem>;

export const updateInventoryItem = (id: number, body: InvItemPatch): Promise<InvItem> =>
  api.patch(`/inventory/items/${id}`, body) as Promise<InvItem>;

/** Products for the optional link (the quoting catalog; read-only here). */
export async function listProductsForLink(): Promise<Array<{ id: number; name: string }>> {
  const rows = (await api.get("/products").catch(() => [])) as Array<{ id: number; name: string; archived_at?: unknown }>;
  return (Array.isArray(rows) ? rows : [])
    .filter((p) => !p.archived_at)
    .map((p) => ({ id: p.id, name: p.name }));
}

// ------------------------------------------------------
// Movement history (admin only: the backend answers 403 for any other role)
// ------------------------------------------------------

export interface InvMovementRow {
  id: number;
  number: string;
  label: string;
  kind: string;
  occurred_on: string;
  quote_id: string | null;
  project_id: number | null;
  reason: string | null;
  note: string | null;
  voided: boolean;
  line_count: number;
  value: number;
  /** "manual" or "invoice" (addendum: now on the list payload). Null for legacy rows. */
  source_type?: string | null;
  /** Invoice id as text when source_type is "invoice". */
  source_id?: string | null;
  /** Set on a reversal row (kind "void"). Never offer Anular on it. */
  reverses_movement_id?: number | null;
}

export const listInventoryMovements = (itemId: number): Promise<{ movements: InvMovementRow[] }> =>
  api.get(`/inventory/movements?item_id=${itemId}&limit=50`) as Promise<{ movements: InvMovementRow[] }>;

/** Origin of a movement for the history table: a manual entry, or the invoice that drove it. */
export function movementOrigin(m: Pick<InvMovementRow, "source_type" | "source_id">): { invoiceId: string | null; label: string } {
  if (m.source_type === "invoice" && m.source_id) {
    return { invoiceId: m.source_id, label: `Factura #${m.source_id}` };
  }
  return { invoiceId: null, label: "Manual" };
}

/** Movement type label. An invoice-driven issue reads as such, so it differs from a manual one at a glance. */
export function movementTypeLabel(m: Pick<InvMovementRow, "kind" | "source_type">): string {
  if (m.kind === "issue_job" && m.source_type === "invoice") return "Salida por factura";
  return MOVEMENT_KIND_LABELS[m.kind] ?? m.kind;
}

// ------------------------------------------------------
// Stock exceptions (Step 2, admin only). Rows are a record: resolution is one stamp, never a delete.
// ------------------------------------------------------

export interface InvStockException {
  id: number;
  invoice_id: number;
  invoice_line_ref: string | null;
  item_id: number | null;
  sku: string | null;
  reason_code: string;
  detail: string;
  created_at: string | null;
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_note: string | null;
  resolution_movement_id: number | null;
}

export const listInventoryExceptions = (opts: { invoiceId?: number; openOnly: boolean }): Promise<{ exceptions: InvStockException[] }> => {
  const q = new URLSearchParams({ open_only: opts.openOnly ? "true" : "false" });
  if (opts.invoiceId != null) q.set("invoice_id", String(opts.invoiceId));
  return api.get(`/inventory/exceptions?${q.toString()}`) as Promise<{ exceptions: InvStockException[] }>;
};

export const resolveInventoryException = (id: number, body: { movement_id: number; note: string }): Promise<InvStockException> =>
  api.post(`/inventory/exceptions/${id}/resolve`, body) as Promise<InvStockException>;

export const MOVEMENT_KIND_LABELS: Record<string, string> = {
  opening: "Carga inicial",
  receipt: "Entrada",
  issue_job: "Salida a trabajo",
  adjustment: "Ajuste",
  void: "Anulación",
  transfer: "Traslado",
};

// ------------------------------------------------------
// Movements (Step 2). Each call posts exactly the body the Step 1 API takes. No warehouse is sent:
// the API defaults it, and the UI never implies a second location (Q8).
// ------------------------------------------------------

export interface InvMovementResult {
  id: number;
  label: string;
  kind: string;
  occurred_on: string;
}

export interface InvLinePreview {
  sku: string;
  name: string;
  stock_unit: InvUnit;
  kind: InvKind;
  tracks_lots: boolean;
  quantity: number;
  total_cost: number;
  unit_cost: number;
  lot_ref: string | null;
  weight_lb: number | null;
}

export interface InvOpeningPreview {
  occurred_on: string;
  rows: InvLinePreview[];
  total_value: number;
}

export const postReceipt = (body: {
  occurred_on?: string;
  note?: string | null;
  lines: Array<{ item_id: number; quantity: number; total_cost: number; lot_ref: string | null; weight_lb: number | null }>;
}): Promise<InvMovementResult> => api.post("/inventory/receipts", body) as Promise<InvMovementResult>;

export const postIssue = (body: {
  occurred_on?: string;
  quote_id: string;
  project_id?: number | null;
  note?: string | null;
  lines: Array<{ item_id: number; quantity: number }>;
}): Promise<InvMovementResult> => api.post("/inventory/issues", body) as Promise<InvMovementResult>;

export const postAdjustment = (body: {
  occurred_on?: string;
  reason: string;
  note?: string | null;
  lines: Array<{ item_id: number; quantity: number; total_cost: number | null }>;
}): Promise<InvMovementResult> => api.post("/inventory/adjustments", body) as Promise<InvMovementResult>;

export const previewOpening = (body: { occurred_on?: string; note?: string | null; rows: Record<string, unknown>[] }): Promise<InvOpeningPreview> =>
  api.post("/inventory/opening/preview", body) as Promise<InvOpeningPreview>;

export const postOpening = (body: { occurred_on?: string; note?: string | null; rows: Record<string, unknown>[] }): Promise<InvMovementResult> =>
  api.post("/inventory/opening", body) as Promise<InvMovementResult>;

export const voidMovement = (id: number, reason: string): Promise<InvMovementResult> =>
  api.post(`/inventory/movements/${id}/void`, { reason }) as Promise<InvMovementResult>;

/** Quote picker source (the job reference an issue requires, I-D9). Only the fields shown are read. */
export async function listQuotesForPicker(): Promise<Array<{ quote_id: string; label: string }>> {
  const rows = (await api.get("/quotes/").catch(() => [])) as Array<{ quote_id?: string | null; quote_number?: number | null; project_name?: string | null; client_name?: string | null }>;
  return (Array.isArray(rows) ? rows : [])
    .filter((q) => typeof q.quote_id === "string" && q.quote_id !== "")
    .map((q) => ({
      quote_id: q.quote_id as string,
      label: `Q-${q.quote_number ?? "—"}${q.project_name ? ` · ${q.project_name}` : ""}${q.client_name ? ` · ${q.client_name}` : ""}`,
    }));
}

/** Project picker (optional job reference, I-D9). */
export async function listProjectsForPicker(): Promise<Array<{ id: number; label: string }>> {
  const rows = (await api.get("/projects/").catch(() => [])) as Array<{ id: number; name: string; project_number?: string | null }>;
  return (Array.isArray(rows) ? rows : []).map((p) => ({ id: p.id, label: `${p.project_number ? `${p.project_number} · ` : ""}${p.name}` }));
}
