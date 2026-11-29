"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { PageHeader } from "@/components/ui/page-header";
import ErrorBanner from "@/components/ui/ErrorBanner";
import InventarioGate from "@/components/inventario/InventarioGate";
import { AdjustmentForm, IssueForm, OpeningForm, ReceiptForm } from "@/components/inventario/MovementForms";
import { inventoryErrorMessage, listInventoryItems, type InvItem, type InvMovementResult } from "@/lib/inventoryApi";

type Tab = "salida" | "entrada" | "ajuste" | "inicial";
const TABS: Array<{ key: Tab; label: string; adminOnly: boolean }> = [
  { key: "salida", label: "Salida a trabajo", adminOnly: false },
  { key: "entrada", label: "Entrada", adminOnly: true },
  { key: "ajuste", label: "Ajuste", adminOnly: true },
  { key: "inicial", label: "Carga inicial", adminOnly: true },
];

export default function MovimientosPage() {
  return <InventarioGate>{({ isAdmin, invoiceLink }) => <Movimientos isAdmin={isAdmin} invoiceLink={invoiceLink} />}</InventarioGate>;
}

function Movimientos({ isAdmin, invoiceLink }: { isAdmin: boolean; invoiceLink: boolean }) {
  const visible = TABS.filter((t) => isAdmin || !t.adminOnly);
  const [tab, setTab] = useState<Tab>("salida");
  const [items, setItems] = useState<InvItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [last, setLast] = useState<InvMovementResult | null>(null);

  useEffect(() => {
    let active = true;
    listInventoryItems(false)
      .then((d) => {
        if (active) setItems(d.items);
      })
      .catch((e) => {
        if (active) setError(inventoryErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, []);

  const onDone = (r: InvMovementResult) => {
    setLast(r);
  };

  return (
    <div className="space-y-6 text-ink">
      <PageHeader
        title="Movimientos"
        subtitle="Entradas, salidas a trabajo, ajustes y carga inicial"
        actions={<Link href={"/inventario" as Route} className="hit-44 relative inline-flex items-center text-sm underline">Volver al inventario</Link>}
      />
      <ErrorBanner message={error} />

      {last && (
        <div role="status" className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          Registrado: {last.label} ({last.kind}, {last.occurred_on}).
          {invoiceLink && <> Número de movimiento para resolver excepciones: <span className="font-semibold tabular-nums">{last.id}</span>.</>}
        </div>
      )}

      <nav aria-label="Tipo de movimiento" className="flex flex-wrap gap-2">
        {visible.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => { setTab(t.key); setLast(null); }}
            className={`hit-44 relative rounded-md border px-3 py-2 text-sm ${tab === t.key ? "border-accent bg-accent/10 font-medium" : "border-line bg-surface"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {!items && !error && <p className="text-sm text-muted">Cargando artículos…</p>}
      {items && tab === "salida" && <IssueForm items={items} onDone={onDone} />}
      {items && isAdmin && tab === "entrada" && <ReceiptForm items={items} onDone={onDone} />}
      {items && isAdmin && tab === "ajuste" && <AdjustmentForm items={items} onDone={onDone} />}
      {items && isAdmin && tab === "inicial" && <OpeningForm onDone={onDone} />}
    </div>
  );
}
