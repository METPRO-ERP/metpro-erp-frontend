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
}

export interface InvItemPatch {
  name?: string;
  notes?: string | null;
  is_active?: boolean;
  standard_length_ft?: number | null;
  product_id?: number | null;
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
};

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
    return { enabled: o?.enabled === true, units: o?.units, kinds: o?.kinds, multi_warehouse: o?.multi_warehouse };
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
  voided_at: string | null;
  line_count: number;
  value: number;
}

export const listInventoryMovements = (itemId: number): Promise<{ movements: InvMovementRow[] }> =>
  api.get(`/inventory/movements?item_id=${itemId}&limit=50`) as Promise<{ movements: InvMovementRow[] }>;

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
