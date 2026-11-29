"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { INV_KINDS, INV_UNITS, listProductsForLink, inventoryErrorMessage, type InvItem, type InvItemInput } from "@/lib/inventoryApi";
import { flagAvailability, FLAG_LABEL } from "@/lib/inventoryFlag";
import { EMPTY_ITEM_FORM, toItemInput, validateItemForm, type ItemFormErrors, type ItemFormState } from "@/lib/inventoryForm";

const field = "max-md:h-11 w-full rounded border border-line bg-surface px-3 text-sm text-ink";

/**
 * Create or edit an item. Identity fields (sku, kind, unit, lot tracking) are frozen once an item has movements
 * (backend ItemPatch). Edit shows them read-only.
 * invoiceLink (switch state from the gate): when false, the invoice flag control is not rendered at all.
 */
export default function ItemForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
  invoiceLink = false,
}: {
  initial?: InvItem;
  onSubmit: (input: InvItemInput) => Promise<void>;
  onCancel: () => void;
  submitLabel: string;
  invoiceLink?: boolean;
}) {
  const editing = Boolean(initial);
  const [form, setForm] = useState<ItemFormState>(() =>
    initial
      ? {
          sku: initial.sku,
          name: initial.name,
          kind: initial.kind,
          stock_unit: initial.stock_unit,
          tracks_lots: initial.tracks_lots,
          standard_length_ft: initial.standard_length_ft == null ? "" : String(initial.standard_length_ft),
          product_id: initial.product_id == null ? "" : String(initial.product_id),
          notes: initial.notes ?? "",
          is_dummy: initial.is_dummy,
          drives_invoice_stock: initial.drives_invoice_stock === true,
        }
      : EMPTY_ITEM_FORM
  );
  const [errors, setErrors] = useState<ItemFormErrors>({});
  const [products, setProducts] = useState<Array<{ id: number; name: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listProductsForLink().then((p) => {
      if (active) setProducts(p);
    });
    return () => {
      active = false;
    };
  }, []);

  const set = <K extends keyof ItemFormState>(k: K, v: ItemFormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateItemForm(form);
    setErrors(errs);
    setServerError(null);
    if (Object.keys(errs).length > 0) return;
    const input = toItemInput(form, invoiceLink);
    setSaving(true);
    try {
      await onSubmit(input);
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label={editing ? "Editar artículo" : "Nuevo artículo"}>
      <ErrorBanner message={serverError} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="inv-sku">Código (SKU)</Label>
          <Input id="inv-sku" className={field} value={form.sku} disabled={editing}
            onChange={(e) => set("sku", e.target.value)} aria-invalid={Boolean(errors.sku)} />
          {errors.sku && <p className="mt-1 text-sm text-red-700">{errors.sku}</p>}
        </div>
        <div>
          <Label htmlFor="inv-name">Nombre</Label>
          <Input id="inv-name" className={field} value={form.name}
            onChange={(e) => set("name", e.target.value)} aria-invalid={Boolean(errors.name)} />
          {errors.name && <p className="mt-1 text-sm text-red-700">{errors.name}</p>}
        </div>
        <div>
          <Label htmlFor="inv-kind">Tipo</Label>
          <select id="inv-kind" className={field} value={form.kind} disabled={editing}
            onChange={(e) => set("kind", e.target.value as ItemFormState["kind"])} aria-invalid={Boolean(errors.kind)}>
            <option value="">Seleccione…</option>
            {INV_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
          </select>
          {errors.kind && <p className="mt-1 text-sm text-red-700">{errors.kind}</p>}
        </div>
        <div>
          <Label htmlFor="inv-unit">Unidad de existencia</Label>
          <select id="inv-unit" className={field} value={form.stock_unit} disabled={editing}
            onChange={(e) => set("stock_unit", e.target.value as ItemFormState["stock_unit"])} aria-invalid={Boolean(errors.stock_unit)}>
            <option value="">Seleccione…</option>
            {INV_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
          </select>
          {errors.stock_unit && <p className="mt-1 text-sm text-red-700">{errors.stock_unit}</p>}
        </div>
        <div>
          <Label htmlFor="inv-length">Longitud estándar (pies, opcional)</Label>
          <Input id="inv-length" inputMode="decimal" className={field} value={form.standard_length_ft}
            onChange={(e) => set("standard_length_ft", e.target.value)} aria-invalid={Boolean(errors.standard_length_ft)} />
          {errors.standard_length_ft && <p className="mt-1 text-sm text-red-700">{errors.standard_length_ft}</p>}
        </div>
        <div>
          <Label htmlFor="inv-product">Producto del catálogo (opcional)</Label>
          <select id="inv-product" className={field} value={form.product_id} onChange={(e) => set("product_id", e.target.value)}>
            <option value="">Sin vínculo</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
        <input type="checkbox" className="h-5 w-5" checked={form.tracks_lots} disabled={editing}
          onChange={(e) => set("tracks_lots", e.target.checked)} />
        Controla por lote (bobinas: referencia de lote y peso)
      </label>

      <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
        <input type="checkbox" className="h-5 w-5" checked={form.is_dummy} disabled={editing}
          onChange={(e) => set("is_dummy", e.target.checked)} />
        Artículo de prueba (se excluye de la valoración; sus movimientos quedan en el registro)
      </label>

      {invoiceLink && (() => {
        const avail = flagAvailability({
          product_id: form.product_id === "" ? null : Number(form.product_id),
          tracks_lots: form.tracks_lots,
          is_active: initial ? initial.is_active : true,
        });
        // A checked flag stays clearable even when it no longer qualifies; setting it needs a qualifying item.
        const disabled = !avail.available && !form.drives_invoice_stock;
        return (
          <div className="space-y-1">
            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              <input type="checkbox" className="h-5 w-5" checked={form.drives_invoice_stock} disabled={disabled}
                onChange={(e) => set("drives_invoice_stock", e.target.checked)} />
              {FLAG_LABEL}
            </label>
            {!avail.available && (
              <p className="text-sm text-muted" data-testid="inv-flag-reason">{avail.reason}</p>
            )}
          </div>
        );
      })()}

      <div>
        <Label htmlFor="inv-notes">Notas (opcional)</Label>
        <textarea id="inv-notes" className={`${field} min-h-11 py-2`} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? "Guardando…" : submitLabel}</Button>
      </div>
    </form>
  );
}
