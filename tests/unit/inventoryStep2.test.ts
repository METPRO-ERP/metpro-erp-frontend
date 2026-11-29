import { describe, expect, it } from "vitest";
import {
  EXCEPTION_REASON_LABELS,
  exceptionReasonLabel,
  inventoryRefusalMessage,
  movementOrigin,
  movementTypeLabel,
} from "@/lib/inventoryApi";
import { flagAvailability, FLAG_LABEL } from "@/lib/inventoryFlag";
import { EMPTY_ITEM_FORM, toItemInput, type ItemFormState } from "@/lib/inventoryForm";

const linkedAndSimple = { product_id: 7, tracks_lots: false, is_active: true };

describe("invoice flag availability (D-c)", () => {
  it("is available for a linked, non-lot, active item", () => {
    expect(flagAvailability(linkedAndSimple)).toEqual({ available: true, reason: null });
  });

  it("explains an unlinked item instead of a silent control", () => {
    const r = flagAvailability({ ...linkedAndSimple, product_id: null });
    expect(r.available).toBe(false);
    expect(r.reason).toContain("producto del catálogo");
  });

  it("explains why a lot-tracked item cannot be flagged", () => {
    const r = flagAvailability({ ...linkedAndSimple, tracks_lots: true });
    expect(r.available).toBe(false);
    expect(r.reason).toContain("control de lote");
  });

  it("explains an inactive item", () => {
    const r = flagAvailability({ ...linkedAndSimple, is_active: false });
    expect(r.available).toBe(false);
    expect(r.reason).toContain("activo");
  });

  it("uses the Spanish control label", () => {
    expect(FLAG_LABEL).toBe("Se descuenta por factura");
  });
});

describe("item input carries the flag only while the switch is on", () => {
  const base: ItemFormState = {
    ...EMPTY_ITEM_FORM,
    sku: "X-1",
    name: "Item",
    kind: "raw_material",
    stock_unit: "Ft",
    product_id: "7",
    drives_invoice_stock: true,
  };

  it("omits the key entirely while the switch is off (request unchanged)", () => {
    const input = toItemInput(base, false);
    expect("drives_invoice_stock" in input).toBe(false);
  });

  it("sends the flag while the switch is on", () => {
    expect(toItemInput(base, true).drives_invoice_stock).toBe(true);
    expect(toItemInput({ ...base, drives_invoice_stock: false }, true).drives_invoice_stock).toBe(false);
  });

  it("defaults to the switch-off shape when no switch state is given", () => {
    expect("drives_invoice_stock" in toItemInput(base)).toBe(false);
  });
});

describe("stock exception reasons in Spanish", () => {
  it("labels every reason code the backend writes", () => {
    for (const code of ["INVENTORY_STOCK_SHORT", "INVENTORY_UNIT_CONFLICT", "INVENTORY_QUANTITY_INVALID",
                        "INVENTORY_POSTING_FAILED", "INVENTORY_REVERSAL_REFUSED"]) {
      expect(EXCEPTION_REASON_LABELS[code], code).toBeTruthy();
      expect(exceptionReasonLabel(code)).not.toContain("INVENTORY_");
    }
  });

  it("falls back to a neutral Spanish label for an unknown code, never the raw code", () => {
    expect(exceptionReasonLabel("SOMETHING_NEW")).toBe("Excepción de stock");
  });
});

describe("movement origin distinguishes manual from invoice-driven", () => {
  it("reads a manual movement as Manual with no invoice link", () => {
    expect(movementOrigin({ source_type: "manual", source_id: null })).toEqual({ invoiceId: null, label: "Manual" });
  });

  it("reads an invoice-driven movement as its source invoice", () => {
    expect(movementOrigin({ source_type: "invoice", source_id: "19" })).toEqual({ invoiceId: "19", label: "Factura #19" });
  });

  it("treats a legacy row with no source fields as manual, never invents an invoice", () => {
    expect(movementOrigin({})).toEqual({ invoiceId: null, label: "Manual" });
  });

  it("labels an invoice-driven issue differently from a manual one", () => {
    expect(movementTypeLabel({ kind: "issue_job", source_type: "invoice" })).toBe("Salida por factura");
    expect(movementTypeLabel({ kind: "issue_job", source_type: "manual" })).toBe("Salida a trabajo");
  });
});

describe("refusal codes for invoice delete and product delete", () => {
  it("returns the Spanish text for a registered refusal", () => {
    expect(inventoryRefusalMessage("INVOICE_HAS_STOCK_EXCEPTIONS")).toContain("excepciones de stock");
    expect(inventoryRefusalMessage("INVENTORY_PRODUCT_DRIVES_STOCK")).toContain("eliminar el producto");
  });

  it("returns null for a code that is not an inventory refusal", () => {
    expect(inventoryRefusalMessage("SOMETHING_ELSE")).toBeNull();
    expect(inventoryRefusalMessage(undefined)).toBeNull();
  });
});
