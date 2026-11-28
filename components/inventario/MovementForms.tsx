"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { businessToday } from "@/lib/dates";
import {
  getInventoryItem,
  inventoryErrorMessage,
  listProjectsForPicker,
  listQuotesForPicker,
  postAdjustment,
  postIssue,
  postOpening,
  postReceipt,
  previewOpening,
  unitLabel,
  INV_KINDS,
  INV_UNITS,
  type InvItem,
  type InvMovementResult,
  type InvOpeningPreview,
  type InvUnit,
} from "@/lib/inventoryApi";
import {
  checkAdjustRow,
  checkIssueHeader,
  checkIssueRow,
  checkOpeningRow,
  checkReason,
  checkReceiptRow,
  LOT_UNKNOWN_MESSAGE,
  type PickerLot,
  type RowErrors,
} from "@/lib/inventoryMovements";

const field = "max-md:h-11 w-full rounded border border-line bg-surface px-3 text-sm text-ink";
const money = (v: number) => `RD$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
let rowSeq = 0;
const nextId = () => ++rowSeq;

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-sm text-red-700">{message}</p> : null;
}

function DateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label htmlFor="mov-date">Fecha</Label>
      <Input id="mov-date" type="date" className={field} value={value} max={businessToday()} onChange={(e) => onChange(e.target.value)} />
      <p className="mt-1 text-xs text-muted">No puede ser futura.</p>
    </div>
  );
}

function ItemSelect({ id, items, value, onChange, error }: { id: string; items: InvItem[]; value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div>
      <Label htmlFor={id}>Artículo</Label>
      <select id={id} className={field} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)}>
        <option value="">Seleccione…</option>
        {items.map((i) => <option key={i.id} value={i.id}>{i.sku} · {i.name} ({unitLabel(i.stock_unit)})</option>)}
      </select>
      <FieldError message={error} />
    </div>
  );
}

function Num({ id, label, value, onChange, error, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} inputMode="decimal" placeholder={placeholder} className={field} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} />
      <FieldError message={error} />
    </div>
  );
}

/**
 * Lot picker for issue and adjustment lines. Rendered only for lot items. Shows the available quantity of each lot
 * as the server states it. A null available quantity is never replaced by a number (LOT_UNKNOWN_MESSAGE).
 */
function LotSelect({ id, lots, value, error, unit, onChange }: { id: string; lots: PickerLot[] | null; value: string; error?: string; unit: string; onChange: (v: string) => void }) {
  if (lots === null) return <p className="text-sm text-ink-muted">Cargando lotes…</p>;
  const unknown = lots.some((l) => l.available_quantity === null || l.available_quantity === undefined);
  return (
    <div>
      <Label htmlFor={id}>Lote de la existencia</Label>
      <select id={id} className={field} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)}>
        <option value="">{lots.length === 0 ? "Sin lotes con existencia" : "Seleccione…"}</option>
        {lots.map((l) => (
          <option key={l.id} value={String(l.id)}>
            {l.available_quantity === null || l.available_quantity === undefined ? `${l.lot_ref} (existencia no disponible)` : `${l.lot_ref} · disponible ${l.available_quantity} ${unit}`}
          </option>
        ))}
      </select>
      {unknown && <p className="mt-1 text-sm text-ink-muted">{LOT_UNKNOWN_MESSAGE}</p>}
      <FieldError message={error} />
    </div>
  );
}

function Actions({ busy, label, onCancel }:{ busy: boolean; label: string; onCancel?: () => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
      {onCancel && <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>Cancelar</Button>}
      <Button type="submit" disabled={busy}>{busy ? "Registrando…" : label}</Button>
    </div>
  );
}

// ------------------------------------------------------
// Entrada (admin): receipt with a typed line total.
// ------------------------------------------------------

interface ReceiptRow { id: number; item_id: string; quantity: string; total_cost: string; lot_ref: string; weight_lb: string; errors: RowErrors }

export function ReceiptForm({ items, onDone }: { items: InvItem[]; onDone: (r: InvMovementResult) => void }) {
  const [date, setDate] = useState(businessToday());
  const [note, setNote] = useState("");
  const [rows, setRows] = useState<ReceiptRow[]>([{ id: nextId(), item_id: "", quantity: "", total_cost: "", lot_ref: "", weight_lb: "", errors: {} }]);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const patch = (id: number, p: Partial<ReceiptRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const checked = rows.map((r) => {
      const res = checkReceiptRow(r, items.find((i) => String(i.id) === r.item_id));
      return { row: r, res };
    });
    setRows(checked.map(({ row, res }) => ({ ...row, errors: res.errors })));
    if (checked.some(({ res }) => Object.keys(res.errors).length > 0)) return;
    setBusy(true);
    try {
      const result = await postReceipt({ occurred_on: date, note: note.trim() || null, lines: checked.map(({ res }) => res.line!) });
      toast.success(`Entrada registrada: ${result.label}`);
      onDone(result);
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Registrar entrada">
      <ErrorBanner message={serverError} />
      <DateField value={date} onChange={setDate} />
      {rows.map((r, idx) => {
        const item = items.find((i) => String(i.id) === r.item_id);
        return (
          <fieldset key={r.id} className="space-y-3 rounded-lg border border-line bg-surface p-4">
            <legend className="px-1 text-sm font-medium">Línea {idx + 1}</legend>
            <ItemSelect id={`rc-item-${r.id}`} items={items} value={r.item_id} error={r.errors.item} onChange={(v) => patch(r.id, { item_id: v })} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Num id={`rc-qty-${r.id}`} label={`Cantidad${item ? ` (${unitLabel(item.stock_unit)})` : ""}`} value={r.quantity} error={r.errors.quantity} onChange={(v) => patch(r.id, { quantity: v })} />
              <Num id={`rc-cost-${r.id}`} label="Costo total pagado (RD$, sin ITBIS)" value={r.total_cost} error={r.errors.total_cost} onChange={(v) => patch(r.id, { total_cost: v })} placeholder="Ej. 12500.00" />
            </div>
            {item?.tracks_lots && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor={`rc-lot-${r.id}`}>Referencia del lote</Label>
                  <Input id={`rc-lot-${r.id}`} className={field} value={r.lot_ref} onChange={(e) => patch(r.id, { lot_ref: e.target.value })} aria-invalid={Boolean(r.errors.lot_ref)} />
                  <FieldError message={r.errors.lot_ref} />
                </div>
                <Num id={`rc-wt-${r.id}`} label="Peso (lb)" value={r.weight_lb} error={r.errors.weight_lb} onChange={(v) => patch(r.id, { weight_lb: v })} />
              </div>
            )}
            {rows.length > 1 && (
              <Button type="button" variant="ghost" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>Quitar línea</Button>
            )}
          </fieldset>
        );
      })}
      <Button type="button" variant="outline" onClick={() => setRows((rs) => [...rs, { id: nextId(), item_id: "", quantity: "", total_cost: "", lot_ref: "", weight_lb: "", errors: {} }])}>
        Agregar línea
      </Button>
      <div>
        <Label htmlFor="rc-note">Nota (opcional)</Label>
        <Input id="rc-note" className={field} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <Actions busy={busy} label="Registrar entrada" />
    </form>
  );
}

// ------------------------------------------------------
// Salida a trabajo (any signed-in user): the job is a quote; cost is never shown (I-D8, I-D9).
// ------------------------------------------------------

interface IssueRow { id: number; item_id: string; quantity: string; lot_id: string; lots: PickerLot[] | null; errors: RowErrors }

/** Loads the lots of a lot item into its row. A failed load shows no lots, so the line cannot be submitted. */
function loadRowLots(setRows: React.Dispatch<React.SetStateAction<IssueRow[]>>, rowId: number, itemId: string) {
  getInventoryItem(Number(itemId))
    .then((d) => setRows((rs) => rs.map((r) => (r.id === rowId && r.item_id === itemId ? { ...r, lots: d.lots } : r))))
    .catch(() => setRows((rs) => rs.map((r) => (r.id === rowId && r.item_id === itemId ? { ...r, lots: [] } : r))));
}

export function IssueForm({ items, onDone }: { items: InvItem[]; onDone: (r: InvMovementResult) => void }) {
  const [date, setDate] = useState(businessToday());
  const [quoteId, setQuoteId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [note, setNote] = useState("");
  const [quotes, setQuotes] = useState<Array<{ quote_id: string; label: string }>>([]);
  const [projects, setProjects] = useState<Array<{ id: number; label: string }>>([]);
  const [rows, setRows] = useState<IssueRow[]>([{ id: nextId(), item_id: "", quantity: "", lot_id: "", lots: null, errors: {} }]);
  const [headerErrors, setHeaderErrors] = useState<RowErrors>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([listQuotesForPicker(), listProjectsForPicker()]).then(([q, p]) => {
      if (!active) return;
      setQuotes(q);
      setProjects(p);
    });
    return () => {
      active = false;
    };
  }, []);

  const patch = (id: number, p: Partial<IssueRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const hErr = checkIssueHeader(quoteId);
    setHeaderErrors(hErr);
    const checked = rows.map((r) => ({
      row: r,
      res: checkIssueRow(r, items.find((i) => String(i.id) === r.item_id), r.lots?.find((l) => String(l.id) === r.lot_id)),
    }));
    setRows(checked.map(({ row, res }) => ({ ...row, errors: res.errors })));
    if (Object.keys(hErr).length > 0 || checked.some(({ res }) => Object.keys(res.errors).length > 0)) return;
    setBusy(true);
    try {
      const result = await postIssue({
        occurred_on: date,
        quote_id: quoteId,
        project_id: projectId === "" ? null : Number(projectId),
        note: note.trim() || null,
        lines: checked.map(({ res }) => res.line!),
      });
      toast.success(`Salida registrada: ${result.label}`);
      onDone(result);
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Registrar salida a trabajo">
      <ErrorBanner message={serverError} />
      <DateField value={date} onChange={setDate} />
      <div>
        <Label htmlFor="is-quote">Cotización del trabajo</Label>
        <select id="is-quote" className={field} value={quoteId} onChange={(e) => setQuoteId(e.target.value)} aria-invalid={Boolean(headerErrors.quote)}>
          <option value="">Seleccione…</option>
          {quotes.map((q) => <option key={q.quote_id} value={q.quote_id}>{q.label}</option>)}
        </select>
        <FieldError message={headerErrors.quote} />
      </div>
      <div>
        <Label htmlFor="is-project">Proyecto (opcional)</Label>
        <select id="is-project" className={field} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">Sin proyecto</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </div>
      {rows.map((r, idx) => (
        <fieldset key={r.id} className="space-y-3 rounded-lg border border-line bg-surface p-4">
          <legend className="px-1 text-sm font-medium">Línea {idx + 1}</legend>
          <ItemSelect
            id={`is-item-${r.id}`}
            items={items}
            value={r.item_id}
            error={r.errors.item}
            onChange={(v) => {
              patch(r.id, { item_id: v, lot_id: "", lots: null, errors: {} });
              if (items.find((i) => String(i.id) === v)?.tracks_lots) loadRowLots(setRows, r.id, v);
            }}
          />
          <Num id={`is-qty-${r.id}`} label="Cantidad" value={r.quantity} error={r.errors.quantity} onChange={(v) => patch(r.id, { quantity: v })} />
          {items.find((i) => String(i.id) === r.item_id)?.tracks_lots && (
            <LotSelect
              id={`is-lot-${r.id}`}
              lots={r.lots}
              value={r.lot_id}
              error={r.errors.lot}
              unit={unitLabel(items.find((i) => String(i.id) === r.item_id)!.stock_unit)}
              onChange={(v) => patch(r.id, { lot_id: v })}
            />
          )}
          {rows.length > 1 && <Button type="button" variant="ghost" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>Quitar línea</Button>}
        </fieldset>
      ))}
      <Button type="button" variant="outline" onClick={() => setRows((rs) => [...rs, { id: nextId(), item_id: "", quantity: "", lot_id: "", lots: null, errors: {} }])}>Agregar línea</Button>
      <div>
        <Label htmlFor="is-note">Nota (opcional)</Label>
        <Input id="is-note" className={field} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <Actions busy={busy} label="Registrar salida" />
    </form>
  );
}

// ------------------------------------------------------
// Ajuste (admin): a reason is mandatory, checked before the API is called.
// ------------------------------------------------------

interface AdjustRow { id: number; item_id: string; direction: "gain" | "loss"; quantity: string; total_cost: string; lot_id: string; lots: PickerLot[] | null; errors: RowErrors }

function loadAdjustRowLots(setRows: React.Dispatch<React.SetStateAction<AdjustRow[]>>, rowId: number, itemId: string) {
  getInventoryItem(Number(itemId))
    .then((d) => setRows((rs) => rs.map((r) => (r.id === rowId && r.item_id === itemId ? { ...r, lots: d.lots } : r))))
    .catch(() => setRows((rs) => rs.map((r) => (r.id === rowId && r.item_id === itemId ? { ...r, lots: [] } : r))));
}

export function AdjustmentForm({ items, onDone }: { items: InvItem[]; onDone: (r: InvMovementResult) => void }) {
  const [date, setDate] = useState(businessToday());
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [reasonError, setReasonError] = useState<RowErrors>({});
  const [rows, setRows] = useState<AdjustRow[]>([{ id: nextId(), item_id: "", direction: "loss", quantity: "", total_cost: "", lot_id: "", lots: null, errors: {} }]);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const patch = (id: number, p: Partial<AdjustRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const rErr = checkReason(reason);
    setReasonError(rErr);
    const checked = rows.map((r) => ({
      row: r,
      res: checkAdjustRow(r, items.find((i) => String(i.id) === r.item_id), r.lots?.find((l) => String(l.id) === r.lot_id)),
    }));
    setRows(checked.map(({ row, res }) => ({ ...row, errors: res.errors })));
    if (Object.keys(rErr).length > 0 || checked.some(({ res }) => Object.keys(res.errors).length > 0)) return;
    setBusy(true);
    try {
      const result = await postAdjustment({
        occurred_on: date,
        reason: reason.trim(),
        note: note.trim() || null,
        lines: checked.map(({ res }) => res.line!),
      });
      toast.success(`Ajuste registrado: ${result.label}`);
      onDone(result);
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" aria-label="Registrar ajuste">
      <ErrorBanner message={serverError} />
      <DateField value={date} onChange={setDate} />
      <div>
        <Label htmlFor="ad-reason">Motivo (obligatorio)</Label>
        <Input id="ad-reason" className={field} value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={Boolean(reasonError.reason)} />
        <FieldError message={reasonError.reason} />
      </div>
      {rows.map((r, idx) => (
        <fieldset key={r.id} className="space-y-3 rounded-lg border border-line bg-surface p-4">
          <legend className="px-1 text-sm font-medium">Línea {idx + 1}</legend>
          <ItemSelect
            id={`ad-item-${r.id}`}
            items={items}
            value={r.item_id}
            error={r.errors.item}
            onChange={(v) => {
              patch(r.id, { item_id: v, lot_id: "", lots: null, errors: {} });
              if (items.find((i) => String(i.id) === v)?.tracks_lots) loadAdjustRowLots(setRows, r.id, v);
            }}
          />
          {items.find((i) => String(i.id) === r.item_id)?.tracks_lots && (
            <LotSelect
              id={`ad-lot-${r.id}`}
              lots={r.lots}
              value={r.lot_id}
              error={r.errors.lot}
              unit={unitLabel(items.find((i) => String(i.id) === r.item_id)!.stock_unit)}
              onChange={(v) => patch(r.id, { lot_id: v })}
            />
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor={`ad-dir-${r.id}`}>Sentido</Label>
              <select id={`ad-dir-${r.id}`} className={field} value={r.direction} onChange={(e) => patch(r.id, { direction: e.target.value as "gain" | "loss", total_cost: "" })}>
                <option value="loss">Pérdida o merma (sale)</option>
                <option value="gain">Ganancia (entra)</option>
              </select>
            </div>
            <Num id={`ad-qty-${r.id}`} label="Cantidad" value={r.quantity} error={r.errors.quantity} onChange={(v) => patch(r.id, { quantity: v })} />
          </div>
          {r.direction === "gain" && (
            <Num id={`ad-cost-${r.id}`} label="Costo total (RD$)" value={r.total_cost} error={r.errors.total_cost} onChange={(v) => patch(r.id, { total_cost: v })} />
          )}
          {rows.length > 1 && <Button type="button" variant="ghost" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>Quitar línea</Button>}
        </fieldset>
      ))}
      <Button type="button" variant="outline" onClick={() => setRows((rs) => [...rs, { id: nextId(), item_id: "", direction: "loss", quantity: "", total_cost: "", lot_id: "", lots: null, errors: {} }])}>Agregar línea</Button>
      <div>
        <Label htmlFor="ad-note">Nota (opcional)</Label>
        <Input id="ad-note" className={field} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      <Actions busy={busy} label="Registrar ajuste" />
    </form>
  );
}

// ------------------------------------------------------
// Carga inicial (admin): one batch, previewed, cost on every line, locked after posting (I-D11).
// ------------------------------------------------------

interface OpeningRowState {
  id: number; sku: string; name: string; kind: string; stock_unit: InvUnit | ""; tracks_lots: boolean;
  standard_length_ft: string; quantity: string; total_cost: string; lot_ref: string; weight_lb: string; errors: RowErrors;
}

const blankOpening = (): OpeningRowState => ({ id: nextId(), sku: "", name: "", kind: "", stock_unit: "", tracks_lots: false, standard_length_ft: "", quantity: "", total_cost: "", lot_ref: "", weight_lb: "", errors: {} });

export function OpeningForm({ onDone }: { onDone: (r: InvMovementResult) => void }) {
  const [date, setDate] = useState(businessToday());
  const [rows, setRows] = useState<OpeningRowState[]>([blankOpening()]);
  const [preview, setPreview] = useState<InvOpeningPreview | null>(null);
  const [locked, setLocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const patch = (id: number, p: Partial<OpeningRowState>) => {
    setPreview(null);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));
  };

  const build = () => {
    const checked = rows.map((r) => ({ r, res: checkOpeningRow(r) }));
    setRows(checked.map(({ r, res }) => ({ ...r, errors: res.errors })));
    if (checked.some(({ res }) => Object.keys(res.errors).length > 0)) return null;
    const skus = checked.map(({ res }) => (res.row as { sku: string }).sku);
    if (new Set(skus).size !== skus.length) {
      setServerError("Un artículo está repetido en la carga inicial.");
      return null;
    }
    return checked.map(({ res }) => res.row!);
  };

  const makePreview = async () => {
    setServerError(null);
    const body = build();
    if (!body) return;
    setBusy(true);
    try {
      setPreview(await previewOpening({ occurred_on: date, rows: body }));
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    setServerError(null);
    const body = build();
    if (!body || !preview) return;
    setBusy(true);
    try {
      const result = await postOpening({ occurred_on: date, rows: body });
      setLocked(true);
      toast.success(`Carga inicial registrada: ${result.label}`);
      onDone(result);
    } catch (err) {
      setServerError(inventoryErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (locked) return <p className="text-sm text-ink">La carga inicial quedó registrada y cerrada. Las correcciones se hacen con ajustes.</p>;

  return (
    <div className="space-y-4">
      <ErrorBanner message={serverError} />
      <DateField value={date} onChange={(v) => { setPreview(null); setDate(v); }} />
      {rows.map((r, idx) => (
        <fieldset key={r.id} className="space-y-3 rounded-lg border border-line bg-surface p-4">
          <legend className="px-1 text-sm font-medium">Línea {idx + 1}</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Num id={`op-sku-${r.id}`} label="Código (SKU)" value={r.sku} error={r.errors.sku} onChange={(v) => patch(r.id, { sku: v })} />
            <Num id={`op-name-${r.id}`} label="Nombre" value={r.name} error={r.errors.name} onChange={(v) => patch(r.id, { name: v })} />
            <div>
              <Label htmlFor={`op-kind-${r.id}`}>Tipo</Label>
              <select id={`op-kind-${r.id}`} className={field} value={r.kind} onChange={(e) => patch(r.id, { kind: e.target.value })}>
                <option value="">Seleccione…</option>
                {INV_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <FieldError message={r.errors.kind} />
            </div>
            <div>
              <Label htmlFor={`op-unit-${r.id}`}>Unidad</Label>
              <select id={`op-unit-${r.id}`} className={field} value={r.stock_unit} onChange={(e) => patch(r.id, { stock_unit: e.target.value as InvUnit })}>
                <option value="">Seleccione…</option>
                {INV_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
              </select>
              <FieldError message={r.errors.stock_unit} />
            </div>
            <Num id={`op-qty-${r.id}`} label="Cantidad" value={r.quantity} error={r.errors.quantity} onChange={(v) => patch(r.id, { quantity: v })} />
            <Num id={`op-cost-${r.id}`} label="Costo total (RD$, sin ITBIS)" value={r.total_cost} error={r.errors.total_cost} onChange={(v) => patch(r.id, { total_cost: v })} />
          </div>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={r.tracks_lots} onChange={(e) => patch(r.id, { tracks_lots: e.target.checked })} />
            Controla por lote (bobina)
          </label>
          {r.tracks_lots && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor={`op-lot-${r.id}`}>Referencia del lote</Label>
                <Input id={`op-lot-${r.id}`} className={field} value={r.lot_ref} onChange={(e) => patch(r.id, { lot_ref: e.target.value })} aria-invalid={Boolean(r.errors.lot_ref)} />
                <FieldError message={r.errors.lot_ref} />
              </div>
              <Num id={`op-wt-${r.id}`} label="Peso (lb)" value={r.weight_lb} error={r.errors.weight_lb} onChange={(v) => patch(r.id, { weight_lb: v })} />
            </div>
          )}
          <FieldError message={r.errors.row} />
          {rows.length > 1 && <Button type="button" variant="ghost" onClick={() => { setPreview(null); setRows((rs) => rs.filter((x) => x.id !== r.id)); }}>Quitar línea</Button>}
        </fieldset>
      ))}
      <Button type="button" variant="outline" onClick={() => { setPreview(null); setRows((rs) => [...rs, blankOpening()]); }}>Agregar línea</Button>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={makePreview} disabled={busy}>Vista previa</Button>
      </div>

      {preview && (
        <section aria-label="Vista previa de la carga inicial" className="space-y-3 rounded-lg border border-line bg-canvas p-4">
          <h2 className="text-sm font-semibold">Vista previa (no registrada)</h2>
          <ul className="space-y-2 text-sm">
            {preview.rows.map((p, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-line pb-2">
                <span>{p.sku} · {p.name}</span>
                <span className="tabular-nums">{p.quantity} {unitLabel(p.stock_unit)} · {money(p.total_cost)} · costo unit. {money(p.unit_cost)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm font-semibold tabular-nums">Valor total: {money(preview.total_value)}</p>
          <p className="text-xs text-muted">Confirmar registra la carga y la cierra. No se puede editar después: las correcciones van por ajustes.</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" onClick={confirm} disabled={busy}>{busy ? "Registrando…" : "Confirmar carga inicial"}</Button>
          </div>
        </section>
      )}
    </div>
  );
}
