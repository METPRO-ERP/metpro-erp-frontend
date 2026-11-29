/**
 * Pure validation for the item form (Phase 1, Step 2). The backend re-checks every rule; this only stops an
 * obviously empty or malformed input before the request, and shows the reason next to the field.
 */

import type { InvItemInput, InvKind, InvUnit } from "@/lib/inventoryApi";

export interface ItemFormState {
  sku: string;
  name: string;
  kind: InvKind | "";
  stock_unit: InvUnit | "";
  tracks_lots: boolean;
  standard_length_ft: string;
  product_id: string;
  notes: string;
  is_dummy: boolean;
  drives_invoice_stock: boolean;
}

export type ItemFormErrors = Partial<Record<keyof ItemFormState, string>>;

export const EMPTY_ITEM_FORM: ItemFormState = {
  sku: "",
  name: "",
  kind: "",
  stock_unit: "",
  tracks_lots: false,
  standard_length_ft: "",
  product_id: "",
  notes: "",
  is_dummy: false,
  drives_invoice_stock: false,
};

const TWO_DECIMALS = /^\d+(\.\d{1,2})?$/;

/** Up to 2 decimals, strictly positive. Empty means "not given" and returns null, not an error. */
export function parseOptionalLength(raw: string): { value: number | null; error?: string } {
  const s = raw.trim();
  if (s === "") return { value: null };
  if (!TWO_DECIMALS.test(s) || Number(s) <= 0) {
    return { value: null, error: "Indique una longitud mayor que cero, con máximo 2 decimales." };
  }
  return { value: Number(s) };
}

export function validateItemForm(f: ItemFormState): ItemFormErrors {
  const e: ItemFormErrors = {};
  if (!f.sku.trim()) e.sku = "Indique el código.";
  if (!f.name.trim()) e.name = "Indique el nombre.";
  if (f.kind === "") e.kind = "Seleccione el tipo.";
  if (f.stock_unit === "") e.stock_unit = "Seleccione la unidad de existencia.";
  const len = parseOptionalLength(f.standard_length_ft);
  if (len.error) e.standard_length_ft = len.error;
  return e;
}

/** Builds the request body from a valid form. Call only after validateItemForm returns no errors. */
export function toItemInput(f: ItemFormState, invoiceLink = false): InvItemInput {
  const len = parseOptionalLength(f.standard_length_ft);
  const input: InvItemInput = {
    sku: f.sku.trim(),
    name: f.name.trim(),
    kind: f.kind as InvKind,
    stock_unit: f.stock_unit as InvUnit,
    tracks_lots: f.tracks_lots,
    standard_length_ft: len.value,
    product_id: f.product_id === "" ? null : Number(f.product_id),
    notes: f.notes.trim() === "" ? null : f.notes.trim(),
    is_dummy: f.is_dummy,
  };
  // Switch off: the key is not sent at all (no request change while the feature is dark).
  if (invoiceLink) input.drives_invoice_stock = f.drives_invoice_stock;
  return input;
}
