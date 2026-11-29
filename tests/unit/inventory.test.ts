import { describe, expect, it } from "vitest";
import { canShowCost, inventoryErrorMessage, kindLabel, unitLabel } from "@/lib/inventoryApi";
import { EMPTY_ITEM_FORM, parseOptionalLength, toItemInput, validateItemForm, type ItemFormState } from "@/lib/inventoryForm";

// Every INVENTORY_* code registered in backend core/billing_errors.py (33 at Step 1 tidy).
const BACKEND_CODES = [
  "INVENTORY_ADJUST_QUANTITY_INVALID", "INVENTORY_ALREADY_VOID", "INVENTORY_COST_INVALID", "INVENTORY_COST_NOT_ALLOWED",
  "INVENTORY_COST_REQUIRED", "INVENTORY_DATE_INVALID", "INVENTORY_DUPLICATE_ROW", "INVENTORY_INSUFFICIENT_STOCK",
  "INVENTORY_ITEM_FIELDS_REQUIRED", "INVENTORY_ITEM_HAS_STOCK", "INVENTORY_ITEM_INACTIVE", "INVENTORY_ITEM_NOT_FOUND",
  "INVENTORY_LENGTH_INVALID", "INVENTORY_LOT_EXISTS", "INVENTORY_LOT_NOT_ALLOWED", "INVENTORY_LOT_REQUIRED",
  "INVENTORY_MOVEMENT_NOT_FOUND", "INVENTORY_NOT_VOIDABLE", "INVENTORY_NO_LINES", "INVENTORY_OPENING_DUMMY",
  "INVENTORY_OPENING_EXISTS", "INVENTORY_OPENING_MISMATCH", "INVENTORY_PRODUCT_NOT_FOUND", "INVENTORY_PROJECT_NOT_FOUND",
  "INVENTORY_QUANTITY_INVALID", "INVENTORY_QUOTE_HAS_ISSUES", "INVENTORY_QUOTE_NOT_FOUND", "INVENTORY_REASON_REQUIRED",
  "INVENTORY_SKU_EXISTS", "INVENTORY_SUPPLIER_NOT_FOUND", "INVENTORY_VOID_BREAKS_STOCK", "INVENTORY_WAREHOUSE_NOT_FOUND",
  "INVENTORY_WAREHOUSE_REQUIRED",
  // Invoice-linked stock (Step 2 scope, backend registry)
  "INVENTORY_FLAG_REQUIRES_PRODUCT", "INVENTORY_FLAG_REQUIRES_NON_LOT", "INVENTORY_FLAG_REQUIRES_ACTIVE",
  "INVENTORY_PRODUCT_ALREADY_DRIVEN", "INVENTORY_PRODUCT_DRIVES_STOCK", "INVENTORY_STOCK_SHORT", "INVENTORY_UNIT_CONFLICT",
  "INVOICE_HAS_STOCK_EXCEPTIONS", "INVENTORY_INVOICE_DELETE_BLOCKED", "INVENTORY_EXCEPTION_NOT_FOUND",
  "INVENTORY_EXCEPTION_ALREADY_RESOLVED", "INVENTORY_POSTING_FAILED", "INVENTORY_REVERSAL_REFUSED",
];

const FALLBACK = "No se pudo completar la operación de inventario. Intente de nuevo.";

function withCode(code: string): Error & { code: string } {
  return Object.assign(new Error(`raw ${code}`), { code });
}

describe("inventory error messages", () => {
  it("maps every registered backend code to a Spanish message, never the fallback", () => {
    for (const code of BACKEND_CODES) {
      const msg = inventoryErrorMessage(withCode(code));
      expect(msg, code).not.toBe(FALLBACK);
      expect(msg, code).not.toContain("INVENTORY_");
    }
  });

  it("maps the switch-off code FEATURE_DISABLED", () => {
    expect(inventoryErrorMessage(withCode("FEATURE_DISABLED"))).toBe("El módulo de inventario no está activo.");
  });

  it("never shows a raw code, stack or status for an unknown error", () => {
    expect(inventoryErrorMessage(withCode("SOMETHING_NEW"))).toBe(FALLBACK);
    expect(inventoryErrorMessage(new Error("API error 500"))).toBe(FALLBACK);
    expect(inventoryErrorMessage(null)).toBe(FALLBACK);
  });

  it("surfaces the stock refusal in Spanish (no silent failure)", () => {
    expect(inventoryErrorMessage(withCode("INVENTORY_INSUFFICIENT_STOCK"))).toBe("No hay existencia suficiente.");
    expect(inventoryErrorMessage(withCode("INVENTORY_ITEM_HAS_STOCK"))).toBe("El artículo tiene existencia: no se puede desactivar.");
  });
});

describe("cost visibility", () => {
  it("shows cost only when the response carries it (admin)", () => {
    expect(canShowCost({ on_hand_value: 0 })).toBe(true);
    expect(canShowCost({ on_hand_value: 125.5 })).toBe(true);
  });

  it("never infers cost for a non-admin response that omits it", () => {
    expect(canShowCost({})).toBe(false);
    expect(canShowCost({ on_hand_value: undefined })).toBe(false);
  });
});

describe("labels", () => {
  it("labels the three stock units and two kinds", () => {
    expect(unitLabel("Ft")).toBe("Pies (Ft)");
    expect(unitLabel("Lb")).toBe("Libras (Lb)");
    expect(unitLabel("Unidad")).toBe("Unidad");
    expect(kindLabel("raw_material")).toBe("Materia prima");
    expect(kindLabel("consumable")).toBe("Consumible");
  });
});

const valid: ItemFormState = {
  ...EMPTY_ITEM_FORM,
  sku: " VIGA-W10 ",
  name: "Viga W 10 x 12",
  kind: "raw_material",
  stock_unit: "Ft",
};

describe("item form validation", () => {
  it("accepts a complete form", () => {
    expect(validateItemForm(valid)).toEqual({});
  });

  it("requires sku, name, kind and unit", () => {
    const e = validateItemForm({ ...EMPTY_ITEM_FORM });
    expect(e.sku).toBeTruthy();
    expect(e.name).toBeTruthy();
    expect(e.kind).toBeTruthy();
    expect(e.stock_unit).toBeTruthy();
  });

  it("treats a blank or whitespace sku as missing", () => {
    expect(validateItemForm({ ...valid, sku: "   " }).sku).toBeTruthy();
  });

  it("refuses a length of zero, negative or with 3 decimals; accepts empty and 2 decimals", () => {
    expect(parseOptionalLength("0").error).toBeTruthy();
    expect(parseOptionalLength("-4").error).toBeTruthy();
    expect(parseOptionalLength("20.125").error).toBeTruthy();
    expect(parseOptionalLength("").value).toBeNull();
    expect(parseOptionalLength("20.5").value).toBe(20.5);
    expect(validateItemForm({ ...valid, standard_length_ft: "abc" }).standard_length_ft).toBeTruthy();
  });

  it("builds the request body: trimmed, nulls for empty optionals, product id as a number", () => {
    const body = toItemInput({ ...valid, standard_length_ft: "", product_id: "", notes: "  " });
    expect(body.sku).toBe("VIGA-W10");
    expect(body.name).toBe("Viga W 10 x 12");
    expect(body.standard_length_ft).toBeNull();
    expect(body.product_id).toBeNull();
    expect(body.notes).toBeNull();
    expect(toItemInput({ ...valid, product_id: "7" }).product_id).toBe(7);
  });
});
