"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PageHeader } from "@/components/ui/page-header";
import InventarioGate from "@/components/inventario/InventarioGate";
import ItemForm from "@/components/inventario/ItemForm";
import { createInventoryItem } from "@/lib/inventoryApi";

export default function NuevoArticuloPage() {
  return <InventarioGate>{({ isAdmin, invoiceLink }) => (isAdmin ? <Nuevo invoiceLink={invoiceLink} /> : <p className="p-6 text-sm text-muted">Solo un administrador puede crear artículos.</p>)}</InventarioGate>;
}

function Nuevo({ invoiceLink }: { invoiceLink: boolean }) {
  const router = useRouter();
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-6 text-ink">
      <PageHeader title="Nuevo artículo" subtitle="Materia prima o consumible" />
      <ItemForm
        invoiceLink={invoiceLink}
        submitLabel="Crear artículo"
        onCancel={() => router.push("/inventario" as Route)}
        onSubmit={async (input) => {
          if (done) return;
          const created = await createInventoryItem(input);
          setDone(true);
          toast.success("Artículo creado.");
          router.push(`/inventario/${created.id}` as Route);
        }}
      />
      <Link href={"/inventario" as Route} className="hit-44 relative inline-flex items-center text-sm underline">Volver al inventario</Link>
    </div>
  );
}
