"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import ErrorBanner from "@/components/ui/ErrorBanner";
import { ResponsiveList } from "@/components/ui/responsive-list";
import { dt } from "@/components/ui/data-table";
import InventarioGate from "@/components/inventario/InventarioGate";
import { StockExceptions } from "@/components/inventario/StockExceptions";
import { inventoryErrorMessage, kindLabel, listInventoryItems, unitLabel, type InvItem, type InvItemsResponse } from "@/lib/inventoryApi";

const money = (v: number) => `RD$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const qty = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });

export default function InventarioPage() {
  return <InventarioGate>{({ isAdmin, invoiceLink }) => <Lista isAdmin={isAdmin} invoiceLink={invoiceLink} />}</InventarioGate>;
}

function Lista({ isAdmin, invoiceLink }: { isAdmin: boolean; invoiceLink: boolean }) {
  const [data, setData] = useState<InvItemsResponse | null>(null);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    listInventoryItems(includeInactive)
      .then((d) => {
        if (!active) return;
        setData(d);
        setError(null);
      })
      .catch((e) => {
        if (active) setError(inventoryErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [includeInactive, tick]);

  const items: InvItem[] = data?.items ?? [];

  return (
    <div className="space-y-6 text-ink">
      <PageHeader
        title="Inventario"
        subtitle="Existencia de materia prima y consumibles"
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href={"/inventario/movimientos" as Route} className={buttonVariants({ variant: "outline" })}>Movimientos</Link>
            {isAdmin && <Link href={"/inventario/nuevo" as Route} className={buttonVariants({ variant: "default" })}>Nuevo artículo</Link>}
          </div>
        }
      />

      <ErrorBanner message={error} onRetry={() => setTick((n) => n + 1)} />

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input type="checkbox" className="h-5 w-5" checked={includeInactive} onChange={(e) => setIncludeInactive(e.target.checked)} />
          Mostrar inactivos
        </label>
        {isAdmin && data?.total_value !== undefined && (
          <p className="text-sm text-muted">Valor total en existencia: <span className="font-semibold text-ink tabular-nums">{money(data.total_value)}</span></p>
        )}
      </div>

      {isAdmin && invoiceLink && (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Excepciones de stock</h2>
          <StockExceptions />
        </section>
      )}

      {data && items.length === 0 && <p className="text-sm text-muted">No hay artículos registrados.</p>}

      {items.length > 0 && (
        <ResponsiveList
          items={items}
          getKey={(i) => i.id}
          renderCard={(i) => (
            <a href={`/inventario/${i.id}`} className="hit-44 relative block rounded-lg border border-line bg-surface p-4 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{i.name}</p>
                  <p className="text-xs text-muted">{i.sku} · {kindLabel(i.kind)}{!i.is_active ? " · Inactivo" : ""}</p>
                </div>
                <p className="shrink-0 text-right tabular-nums">{qty(i.on_hand)} {i.stock_unit}</p>
              </div>
              {isAdmin && i.on_hand_value !== undefined && (
                <p className="mt-2 text-sm text-muted">Valor: <span className="tabular-nums text-ink">{money(i.on_hand_value)}</span></p>
              )}
            </a>
          )}
        >
          <table className={dt.table}>
            <thead className={dt.thead}>
              <tr>
                <th className={dt.th}>Código</th>
                <th className={dt.th}>Nombre</th>
                <th className={dt.th}>Tipo</th>
                <th className={dt.th}>Unidad</th>
                <th className={dt.thRight}>Existencia</th>
                {isAdmin && <th className={dt.thRight}>Valor</th>}
                {isAdmin && <th className={dt.thRight}>Costo prom.</th>}
              </tr>
            </thead>
            <tbody className={dt.tbody}>
              {items.map((i) => (
                <tr key={i.id} className={dt.tr}>
                  <td className={dt.td}><a href={`/inventario/${i.id}`} className="hit-44 relative font-medium text-accent underline">{i.sku}</a></td>
                  <td className={dt.tdTrunc} title={i.name}>{i.name}{!i.is_active ? " (inactivo)" : ""}</td>
                  <td className={dt.td}>{kindLabel(i.kind)}</td>
                  <td className={dt.td}>{unitLabel(i.stock_unit)}</td>
                  <td className={dt.tdRight}>{qty(i.on_hand)}</td>
                  {isAdmin && <td className={dt.tdRight}>{i.on_hand_value !== undefined ? money(i.on_hand_value) : "—"}</td>}
                  {isAdmin && <td className={dt.tdRight}>{i.average_cost != null ? money(i.average_cost) : "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveList>
      )}

      {!data && !error && <p className="text-sm text-muted">Cargando…</p>}
    </div>
  );
}
