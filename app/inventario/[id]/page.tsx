"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { dt } from "@/components/ui/data-table";
import InventarioGate from "@/components/inventario/InventarioGate";
import {
  getInventoryItem,
  inventoryErrorMessage,
  kindLabel,
  listInventoryMovements,
  voidMovement,
  movementOrigin,
  movementTypeLabel,
  unitLabel,
  updateInventoryItem,
  type InvItemDetail,
  type InvMovementRow,
} from "@/lib/inventoryApi";

const money = (v: number) => `RD$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const qty = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });

export default function InventarioItemPage() {
  return <InventarioGate>{({ isAdmin, invoiceLink }) => <Detalle isAdmin={isAdmin} invoiceLink={invoiceLink} />}</InventarioGate>;
}

function Detalle({ isAdmin, invoiceLink }: { isAdmin: boolean; invoiceLink: boolean }) {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<InvItemDetail | null>(null);
  const [movements, setMovements] = useState<InvMovementRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [voidingId, setVoidingId] = useState<number | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const [voidError, setVoidError] = useState<string | null>(null);

  const doVoid = async (movementId: number) => {
    setVoidError(null);
    if (voidReason.trim() === "") {
      setVoidError("Indique el motivo de la anulación. Es obligatorio.");
      return;
    }
    setBusy(true);
    try {
      const r = await voidMovement(movementId, voidReason.trim());
      toast.success(`Anulado con ${r.label}`);
      setVoidingId(null);
      setVoidReason("");
      setTick((n) => n + 1);
    } catch (e) {
      // Refusals (already void, would break stock or value, reversal, opening) surface as their registered message.
      setVoidError(inventoryErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!Number.isFinite(id)) return;
    let active = true;
    getInventoryItem(id)
      .then((d) => {
        if (!active) return;
        setItem(d);
        setError(null);
      })
      .catch((e) => {
        if (active) setError(inventoryErrorMessage(e));
      });
    // Movement history is admin-only (I-D8). Non-admins never request it.
    if (isAdmin) {
      listInventoryMovements(id)
        .then((r) => {
          if (active) setMovements(r.movements);
        })
        .catch(() => {
          if (active) setMovements([]);
        });
    }
    return () => {
      active = false;
    };
  }, [id, isAdmin, tick]);

  const setActive = async (is_active: boolean) => {
    setBusy(true);
    try {
      await updateInventoryItem(id, { is_active });
      toast.success(is_active ? "Artículo activado." : "Artículo desactivado.");
      setTick((n) => n + 1);
    } catch (e) {
      // Surfaced, never pre-empted: the backend refuses deactivation while the item holds stock.
      toast.error(inventoryErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (error && !item) return <div className="space-y-4"><ErrorBanner message={error} /><Link href={"/inventario" as Route} className="hit-44 relative inline-flex items-center text-sm underline">Volver al inventario</Link></div>;
  if (!item) return <p className="text-sm text-muted">Cargando…</p>;

  return (
    <div className="space-y-6 text-ink">
      <PageHeader
        title={item.name}
        subtitle={`${item.sku} · ${kindLabel(item.kind)} · ${unitLabel(item.stock_unit)}${item.is_active ? "" : " · Inactivo"}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href={"/inventario" as Route} className={buttonVariants({ variant: "outline" })}>Volver</Link>
            {isAdmin && <Link href={`/inventario/${item.id}/editar` as Route} className={buttonVariants({ variant: "default" })}>Editar</Link>}
          </div>
        }
      />

      <ErrorBanner message={error} />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-line bg-surface p-4"><p className="text-xs text-muted">Existencia</p><p className="text-lg font-semibold tabular-nums">{qty(item.on_hand)} {item.stock_unit}</p></div>
        {isAdmin && item.on_hand_value !== undefined && (
          <div className="rounded-lg border border-line bg-surface p-4"><p className="text-xs text-muted">Valor</p><p className="text-lg font-semibold tabular-nums">{money(item.on_hand_value)}</p></div>
        )}
        {isAdmin && item.average_cost != null && (
          <div className="rounded-lg border border-line bg-surface p-4"><p className="text-xs text-muted">Costo promedio</p><p className="text-lg font-semibold tabular-nums">{money(item.average_cost)}</p></div>
        )}
        {item.standard_length_ft != null && (
          <div className="rounded-lg border border-line bg-surface p-4"><p className="text-xs text-muted">Longitud estándar</p><p className="text-lg font-semibold tabular-nums">{qty(item.standard_length_ft)} ft</p></div>
        )}
      </section>

      {item.warehouses.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Existencia por almacén</h2>
          <div className={dt.wrap}>
            <table className={dt.table}>
              <thead className={dt.thead}><tr>
                <th className={dt.th}>Almacén</th>
                <th className={dt.thRight}>Existencia</th>
                {isAdmin && <th className={dt.thRight}>Valor</th>}
              </tr></thead>
              <tbody className={dt.tbody}>
                {item.warehouses.map((w) => (
                  <tr key={w.warehouse_id} className={dt.tr}>
                    <td className={dt.td}>{w.name}</td>
                    <td className={dt.tdRight}>{qty(w.on_hand)}</td>
                    {isAdmin && <td className={dt.tdRight}>{w.on_hand_value !== undefined ? money(w.on_hand_value) : "—"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {item.tracks_lots && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Lotes</h2>
          {item.lots.length === 0 && <p className="text-sm text-muted">Sin lotes registrados.</p>}
          {item.lots.length > 0 && (
            <div className={dt.wrap}>
              <table className={dt.table}>
                <thead className={dt.thead}><tr>
                  <th className={dt.th}>Referencia</th>
                  <th className={dt.thRight}>Peso (lb)</th>
                  <th className={dt.thRight}>Cantidad de entrada</th>
                  {isAdmin && <th className={dt.thRight}>Costo de entrada</th>}
                </tr></thead>
                <tbody className={dt.tbody}>
                  {item.lots.map((l) => (
                    <tr key={l.id} className={dt.tr}>
                      <td className={dt.td}>{l.lot_ref}</td>
                      <td className={dt.tdRight}>{l.weight_lb != null ? qty(l.weight_lb) : "—"}</td>
                      <td className={dt.tdRight}>{qty(l.entry_quantity)}</td>
                      {isAdmin && <td className={dt.tdRight}>{l.entry_cost != null ? money(l.entry_cost) : "—"}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {isAdmin && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Movimientos</h2>
          {movements === null && <p className="text-sm text-muted">Cargando…</p>}
          {movements && movements.length === 0 && <p className="text-sm text-muted">Sin movimientos.</p>}
          {movements && movements.length > 0 && (
            <div className={dt.wrap}>
              <table className={dt.table}>
                <thead className={dt.thead}><tr>
                  <th className={dt.th}>Número</th>
                  <th className={dt.th}>Fecha</th>
                  <th className={dt.th}>Tipo</th>
                  {invoiceLink && <th className={dt.th}>Origen</th>}
                  <th className={dt.th}>Motivo / nota</th>
                  <th className={dt.thRight}>Valor</th>
                  <th className={dt.th}>Estado</th>
                  <th className={dt.th}>Acción</th>
                </tr></thead>
                <tbody className={dt.tbody}>
                  {movements.map((m) => {
                    const origin = movementOrigin(m);
                    return (
                    <tr key={m.id} className={dt.tr}>
                      <td className={dt.td}>{m.label}</td>
                      <td className={dt.td}>{m.occurred_on}</td>
                      <td className={dt.td}>{movementTypeLabel(m)}</td>
                      {invoiceLink && (
                        <td className={dt.td}>
                          {origin.invoiceId ? (
                            <Link href={`/invoices/${origin.invoiceId}` as Route} className="hit-44 relative underline">{origin.label}</Link>
                          ) : origin.label}
                        </td>
                      )}
                      <td className={dt.tdTrunc} title={m.reason ?? m.note ?? ""}>{m.reason ?? m.note ?? "—"}</td>
                      <td className={dt.tdRight}>{money(m.value)}</td>
                      <td className={dt.td}>{m.voided ? "Anulado" : "Vigente"}</td>
                      <td className={dt.td}>
                        {/* Rider: a reversal row (kind void) is never voidable by the backend. Offer no Anular on it. */}
                        {!m.voided && m.kind !== "void" && voidingId !== m.id && (
                          <Button variant="ghost" onClick={() => { setVoidError(null); setVoidReason(""); setVoidingId(m.id); }}>Anular</Button>
                        )}
                        {voidingId === m.id && (
                          <div className="space-y-2">
                            <label className="block text-sm">
                              Motivo (obligatorio)
                              <input className="mt-1 max-md:h-11 w-full rounded border border-line bg-surface px-3 text-sm" value={voidReason} onChange={(e) => setVoidReason(e.target.value)} />
                            </label>
                            {voidError && <p className="text-sm text-red-700">{voidError}</p>}
                            <div className="flex gap-2">
                              <Button variant="outline" disabled={busy} onClick={() => doVoid(m.id)}>Confirmar anulación</Button>
                              <Button variant="ghost" disabled={busy} onClick={() => setVoidingId(null)}>Cancelar</Button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {isAdmin && (
        <section className="flex flex-wrap gap-2 border-t border-line pt-4">
          {item.is_active ? (
            <Button variant="outline" disabled={busy} onClick={() => setActive(false)}>Desactivar artículo</Button>
          ) : (
            <Button variant="outline" disabled={busy} onClick={() => setActive(true)}>Activar artículo</Button>
          )}
          <Button variant="ghost" onClick={() => router.push("/inventario" as Route)}>Volver al inventario</Button>
        </section>
      )}
    </div>
  );
}
