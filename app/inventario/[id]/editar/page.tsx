"use client";

import { useEffect, useState } from "react";
import type { Route } from "next";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PageHeader } from "@/components/ui/page-header";
import ErrorBanner from "@/components/ui/ErrorBanner";
import InventarioGate from "@/components/inventario/InventarioGate";
import ItemForm from "@/components/inventario/ItemForm";
import { getInventoryItem, inventoryErrorMessage, updateInventoryItem, type InvItem } from "@/lib/inventoryApi";

export default function EditarArticuloPage() {
  return <InventarioGate>{({ isAdmin }) => (isAdmin ? <Editar /> : <p className="p-6 text-sm text-muted">Solo un administrador puede editar artículos.</p>)}</InventarioGate>;
}

function Editar() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const [item, setItem] = useState<InvItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getInventoryItem(id)
      .then((d) => {
        if (active) setItem(d);
      })
      .catch((e) => {
        if (active) setError(inventoryErrorMessage(e));
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <ErrorBanner message={error} />;
  if (!item) return <p className="text-sm text-muted">Cargando…</p>;

  return (
    <div className="space-y-6 text-ink">
      <PageHeader title="Editar artículo" subtitle={`${item.sku} · el código, el tipo y la unidad no se cambian`} />
      <ItemForm
        initial={item}
        submitLabel="Guardar cambios"
        onCancel={() => router.push(`/inventario/${id}` as Route)}
        onSubmit={async (input) => {
          // Only the patchable fields are sent (identity is frozen once an item has movements).
          await updateInventoryItem(id, {
            name: input.name,
            notes: input.notes,
            standard_length_ft: input.standard_length_ft,
            product_id: input.product_id,
          });
          toast.success("Artículo actualizado.");
          router.push(`/inventario/${id}` as Route);
        }}
      />
    </div>
  );
}
