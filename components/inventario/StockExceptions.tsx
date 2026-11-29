"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { dt } from "@/components/ui/data-table";
import {
  exceptionReasonLabel,
  getInventoryOptions,
  inventoryErrorMessage,
  inventoryRefusalMessage,
  listInventoryExceptions,
  resolveInventoryException,
  type InvStockException,
} from "@/lib/inventoryApi";
import { useCurrentRole } from "@/lib/currentRole";

const field = "max-md:h-11 w-full rounded border border-line bg-surface px-3 text-sm text-ink";

function refusalOf(err: unknown, fallback: string): string {
  const code = (err as { code?: unknown } | null)?.code;
  return inventoryRefusalMessage(code) ?? fallback;
}

/**
 * Stock exceptions (admin only). Open rows can be resolved against a movement (the manual correction).
 * Resolved rows stay readable as the audit record. Nothing is deleted.
 * invoiceId: when given, lists that invoice only and hides the invoice column.
 */
export function StockExceptions({ invoiceId }: { invoiceId?: number }) {
  const [rows, setRows] = useState<InvStockException[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const [movementId, setMovementId] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listInventoryExceptions({ invoiceId, openOnly: false })
      .then((r) => {
        if (!active) return;
        setRows(r.exceptions);
        setError(null);
      })
      .catch((e) => {
        if (active) setError(inventoryErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [invoiceId, tick]);

  const open = (rows ?? []).filter((r) => r.resolved_at == null);
  const resolved = (rows ?? []).filter((r) => r.resolved_at != null);

  const submitResolve = async (ex: InvStockException) => {
    setFormError(null);
    const mid = Number(movementId);
    if (!Number.isInteger(mid) || mid <= 0) {
      setFormError("Indique el número del movimiento de corrección.");
      return;
    }
    if (note.trim() === "") {
      setFormError("Indique una nota de resolución.");
      return;
    }
    setBusy(true);
    try {
      await resolveInventoryException(ex.id, { movement_id: mid, note: note.trim() });
      toast.success("Excepción resuelta.");
      setResolvingId(null);
      setMovementId("");
      setNote("");
      setTick((n) => n + 1);
    } catch (e) {
      setFormError(refusalOf(e, "No se pudo resolver la excepción. Intente de nuevo."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <ErrorBanner message={error} />
      {rows === null && !error && <p className="text-sm text-muted">Cargando…</p>}

      {rows !== null && (
        <>
          <h3 className="text-sm font-semibold">Abiertas ({open.length})</h3>
          {open.length === 0 && <p className="text-sm text-muted">Sin excepciones abiertas.</p>}
          {open.length > 0 && (
            <div className={dt.wrap}>
              <table className={dt.table}>
                <thead className={dt.thead}><tr>
                  <th className={dt.th}>Fecha</th>
                  {invoiceId == null && <th className={dt.th}>Factura</th>}
                  <th className={dt.th}>Artículo</th>
                  <th className={dt.th}>Motivo</th>
                  <th className={dt.th}>Detalle</th>
                  <th className={dt.th}>Acción</th>
                </tr></thead>
                <tbody className={dt.tbody}>
                  {open.map((ex) => (
                    <tr key={ex.id} className={dt.tr}>
                      <td className={dt.td}>{ex.created_at ? ex.created_at.slice(0, 10) : "—"}</td>
                      {invoiceId == null && (
                        <td className={dt.td}>
                          <Link href={`/invoices/${ex.invoice_id}` as Route} className="hit-44 relative underline">Factura #{ex.invoice_id}</Link>
                        </td>
                      )}
                      <td className={dt.td}>{ex.sku ?? "—"}</td>
                      <td className={dt.td}>{exceptionReasonLabel(ex.reason_code)}</td>
                      <td className={dt.tdTrunc} title={ex.detail}>{ex.detail}</td>
                      <td className={dt.td}>
                        {resolvingId !== ex.id && (
                          <Button variant="ghost" onClick={() => { setFormError(null); setMovementId(""); setNote(""); setResolvingId(ex.id); }}>Resolver</Button>
                        )}
                        {resolvingId === ex.id && (
                          <div className="space-y-2">
                            <label className="block text-sm">
                              Número del movimiento de corrección
                              <input inputMode="numeric" className={field} value={movementId} onChange={(e) => setMovementId(e.target.value)} />
                            </label>
                            <label className="block text-sm">
                              Nota de resolución
                              <input className={field} value={note} onChange={(e) => setNote(e.target.value)} />
                            </label>
                            {formError && <p className="text-sm text-red-700">{formError}</p>}
                            <div className="flex gap-2">
                              <Button variant="outline" disabled={busy} onClick={() => submitResolve(ex)}>Confirmar resolución</Button>
                              <Button variant="ghost" disabled={busy} onClick={() => setResolvingId(null)}>Cancelar</Button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {resolved.length > 0 && (
            <>
              <h3 className="text-sm font-semibold">Resueltas ({resolved.length})</h3>
              <div className={dt.wrap}>
                <table className={dt.table}>
                  <thead className={dt.thead}><tr>
                    <th className={dt.th}>Motivo</th>
                    {invoiceId == null && <th className={dt.th}>Factura</th>}
                    <th className={dt.th}>Artículo</th>
                    <th className={dt.th}>Resuelta</th>
                    <th className={dt.th}>Por</th>
                    <th className={dt.th}>Movimiento</th>
                    <th className={dt.th}>Nota</th>
                  </tr></thead>
                  <tbody className={dt.tbody}>
                    {resolved.map((ex) => (
                      <tr key={ex.id} className={dt.tr}>
                        <td className={dt.td}>{exceptionReasonLabel(ex.reason_code)}</td>
                        {invoiceId == null && <td className={dt.td}>Factura #{ex.invoice_id}</td>}
                        <td className={dt.td}>{ex.sku ?? "—"}</td>
                        <td className={dt.td}>{ex.resolved_at ? ex.resolved_at.slice(0, 10) : "—"}</td>
                        <td className={dt.td}>{ex.resolved_by ?? "—"}</td>
                        <td className={dt.td}>{ex.resolution_movement_id ?? "—"}</td>
                        <td className={dt.tdTrunc} title={ex.resolution_note ?? ""}>{ex.resolution_note ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Invoice detail panel "Excepciones de stock". Renders nothing unless the user is admin AND the
 * invoice-link switch is on. With the switch off the invoice screen is unchanged.
 */
export function InvoiceStockExceptionsPanel({ invoiceId }: { invoiceId: number }) {
  const { isAdmin, loading: roleLoading } = useCurrentRole();
  const [invoiceLink, setInvoiceLink] = useState(false);

  useEffect(() => {
    let active = true;
    getInventoryOptions().then((o) => {
      if (active) setInvoiceLink(o.enabled && o.invoice_link === true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (roleLoading || !isAdmin || !invoiceLink) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">Excepciones de stock</h2>
      <StockExceptions invoiceId={invoiceId} />
    </section>
  );
}
