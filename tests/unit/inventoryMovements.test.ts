import { describe, expect, it } from "vitest";
import type { InvItem } from "@/lib/inventoryApi";
import {
  checkAdjustRow,
  checkIssueRow,
  checkLot,
  checkOpeningRow,
  checkReason,
  checkReceiptRow,
  LOT_UNKNOWN_MESSAGE,
  parsePositive,
  parseSignedQty,
  isDummyBlocked,
  type OpeningRowForm,
  type PickerLot,
} from "@/lib/inventoryMovements";

const base: InvItem = {
  id: 7, sku: "TOR-34", name: "Tornillo 3/4", kind: "consumable", stock_unit: "Unidad", tracks_lots: false,
  standard_length_ft: null, product_id: null, is_active: true, is_dummy: false, notes: null, on_hand: 0,
};
const coil: InvItem = { ...base, id: 8, sku: "BOB-1", name: "Bobina", stock_unit: "Ft", tracks_lots: true, kind: "raw_material" };
const dummy: InvItem = { ...base, id: 9, is_dummy: true };

const OP: OpeningRowForm = {
  sku: "VIGA-1", name: "Viga", kind: "raw_material", stock_unit: "Ft", tracks_lots: false,
  standard_length_ft: "", quantity: "20", total_cost: "1500.00", lot_ref: "", weight_lb: "",
};

describe("quantities", () => {
  it("accepts a positive value with up to 2 decimals", () => {
    expect(parsePositive("12.5").value).toBe(12.5);
    expect(parsePositive("0.01").value).toBe(0.01);
  });

  it("refuses zero, negative, 3 decimals and text", () => {
    expect(parsePositive("0").error).toBeTruthy();
    expect(parsePositive("-1").error).toBeTruthy();
    expect(parsePositive("1.234").error).toBeTruthy();
    expect(parsePositive("abc").error).toBeTruthy();
    expect(parsePositive("").error).toBeTruthy();
  });

  it("signs an adjustment by direction and refuses zero", () => {
    expect(parseSignedQty("3", "gain").value).toBe(3);
    expect(parseSignedQty("3", "loss").value).toBe(-3);
    expect(parseSignedQty("0", "loss").error).toBeTruthy();
  });
});

describe("lots (I-D5)", () => {
  it("a lot item needs a reference and a weight", () => {
    expect(checkLot({ tracks_lots: true, lot_ref: "", weight_lb: "" }).errors.lot_ref).toBeTruthy();
    expect(checkLot({ tracks_lots: true, lot_ref: "L1", weight_lb: "" }).errors.weight_lb).toBeTruthy();
    const ok = checkLot({ tracks_lots: true, lot_ref: " L1 ", weight_lb: "850" });
    expect(ok.errors).toEqual({});
    expect(ok.lot_ref).toBe("L1");
    expect(ok.weight_lb).toBe(850);
  });

  it("a non-lot item takes neither lot nor weight", () => {
    expect(checkLot({ tracks_lots: false, lot_ref: "L1", weight_lb: "" }).errors.lot_ref).toBeTruthy();
    expect(checkLot({ tracks_lots: false, lot_ref: "", weight_lb: "10" }).errors.weight_lb).toBeTruthy();
    expect(checkLot({ tracks_lots: false, lot_ref: "", weight_lb: "" }).errors).toEqual({});
  });
});

describe("receipt line (cost is a typed line total)", () => {
  it("accepts a valid non-lot line and returns the total, not a unit price", () => {
    const r = checkReceiptRow({ item_id: "7", quantity: "100", total_cost: "2500.50", lot_ref: "", weight_lb: "" }, base);
    expect(r.errors).toEqual({});
    expect(r.line).toEqual({ item_id: 7, quantity: 100, total_cost: 2500.5, lot_ref: null, weight_lb: null });
  });

  it("refuses a missing or zero total cost", () => {
    expect(checkReceiptRow({ item_id: "7", quantity: "1", total_cost: "", lot_ref: "", weight_lb: "" }, base).errors.total_cost).toBeTruthy();
    expect(checkReceiptRow({ item_id: "7", quantity: "1", total_cost: "0", lot_ref: "", weight_lb: "" }, base).errors.total_cost).toBeTruthy();
  });

  it("a coil receipt requires lot reference and weight", () => {
    const r = checkReceiptRow({ item_id: "8", quantity: "300", total_cost: "9000", lot_ref: "", weight_lb: "" }, coil);
    expect(r.line).toBeUndefined();
    expect(r.errors.lot_ref).toBeTruthy();
    expect(r.errors.weight_lb).toBeTruthy();
  });
});

const lotA: PickerLot = { id: 40, lot_ref: "C-001", available_quantity: 100 };
const lotUnknown: PickerLot = { id: 41, lot_ref: "C-002", available_quantity: null };

describe("issue line (quote required; a lot item names a lot covered by its available quantity, I-D5)", () => {
  it("accepts a non-lot item with a quantity and sends no lot", () => {
    expect(checkIssueRow({ item_id: "7", quantity: "4", lot_id: "" }, base).line).toEqual({ item_id: 7, quantity: 4 });
  });

  it("refuses a non-lot item that carries a lot", () => {
    expect(checkIssueRow({ item_id: "7", quantity: "4", lot_id: "40" }, base, lotA).errors.lot).toBeTruthy();
  });

  it("a lot item needs a named lot", () => {
    const r = checkIssueRow({ item_id: "8", quantity: "10", lot_id: "" }, coil);
    expect(r.line).toBeUndefined();
    expect(r.errors.lot).toBeTruthy();
  });

  it("a lot item issues from the named lot when the quantity is covered", () => {
    expect(checkIssueRow({ item_id: "8", quantity: "100", lot_id: "40" }, coil, lotA).line).toEqual({ item_id: 8, quantity: 100, lot_id: 40 });
  });

  it("refuses more than the named lot holds, even if the item holds more", () => {
    const r = checkIssueRow({ item_id: "8", quantity: "101", lot_id: "40" }, coil, lotA);
    expect(r.line).toBeUndefined();
    expect(r.errors.quantity).toContain("100");
  });

  it("never invents a number when the available quantity is unknown", () => {
    const r = checkIssueRow({ item_id: "8", quantity: "1", lot_id: "41" }, coil, lotUnknown);
    expect(r.line).toBeUndefined();
    expect(r.errors.lot).toBe(LOT_UNKNOWN_MESSAGE);
  });

  it("refuses no item and zero quantity", () => {
    expect(checkIssueRow({ item_id: "", quantity: "1", lot_id: "" }, undefined).errors.item).toBeTruthy();
    expect(checkIssueRow({ item_id: "7", quantity: "0", lot_id: "" }, base).errors.quantity).toBeTruthy();
  });
});

describe("adjustment", () => {
  it("a gain needs a typed total cost", () => {
    expect(checkAdjustRow({ item_id: "7", direction: "gain", quantity: "2", total_cost: "", lot_id: "" }, base).errors.total_cost).toBeTruthy();
    expect(checkAdjustRow({ item_id: "7", direction: "gain", quantity: "2", total_cost: "300", lot_id: "" }, base).line).toEqual({ item_id: 7, quantity: 2, total_cost: 300 });
  });

  it("a loss is valued at average and must carry no cost", () => {
    expect(checkAdjustRow({ item_id: "7", direction: "loss", quantity: "2", total_cost: "300", lot_id: "" }, base).errors.total_cost).toBeTruthy();
    expect(checkAdjustRow({ item_id: "7", direction: "loss", quantity: "2", total_cost: "", lot_id: "" }, base).line).toEqual({ item_id: 7, quantity: -2, total_cost: null });
  });

  it("a loss on a lot item cannot exceed the named lot", () => {
    expect(checkAdjustRow({ item_id: "8", direction: "loss", quantity: "101", total_cost: "", lot_id: "40" }, coil, lotA).errors.quantity).toBeTruthy();
    expect(checkAdjustRow({ item_id: "8", direction: "loss", quantity: "100", total_cost: "", lot_id: "40" }, coil, lotA).line)
      .toEqual({ item_id: 8, quantity: -100, total_cost: null, lot_id: 40 });
  });

  it("a gain on a lot item needs a named lot and has no cap", () => {
    expect(checkAdjustRow({ item_id: "8", direction: "gain", quantity: "500", total_cost: "900", lot_id: "" }, coil).errors.lot).toBeTruthy();
    expect(checkAdjustRow({ item_id: "8", direction: "gain", quantity: "500", total_cost: "900", lot_id: "40" }, coil, lotA).line)
      .toEqual({ item_id: 8, quantity: 500, total_cost: 900, lot_id: 40 });
  });

  it("the reason is mandatory before any request", () => {
    expect(checkReason("").reason).toBeTruthy();
    expect(checkReason("   ").reason).toBeTruthy();
    expect(checkReason("Conteo físico").reason).toBeUndefined();
  });
});

describe("opening line (cost required on every line, I-D11)", () => {
  it("a line with no cost cannot be added", () => {
    const r = checkOpeningRow({ ...OP, total_cost: "" });
    expect(r.row).toBeUndefined();
    expect(r.errors.total_cost).toContain("obligatorio");
  });

  it("a complete non-lot line builds the request row", () => {
    const r = checkOpeningRow(OP);
    expect(r.errors).toEqual({});
    expect(r.row).toMatchObject({ sku: "VIGA-1", quantity: 20, total_cost: 1500, lot_ref: null, weight_lb: null, standard_length_ft: null });
  });

  it("a coil opening line needs lot and weight", () => {
    expect(checkOpeningRow({ ...OP, tracks_lots: true }).errors.lot_ref).toBeTruthy();
    expect(checkOpeningRow({ ...OP, tracks_lots: true, lot_ref: "B-9", weight_lb: "700" }).row).toMatchObject({ lot_ref: "B-9", weight_lb: 700 });
  });

  it("a dummy item is blocked from the opening batch", () => {
    expect(isDummyBlocked(dummy)).toBe(true);
    expect(isDummyBlocked(base)).toBe(false);
  });
});
