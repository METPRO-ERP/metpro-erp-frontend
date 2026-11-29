"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getInventoryOptions } from "@/lib/inventoryApi";
import { useCurrentRole } from "@/lib/currentRole";

/**
 * Fail-closed gate for every inventory screen. Switch off, or the options call fails: the screen
 * renders a plain notice and nothing else (no data request is made beyond the options call).
 * children receives isAdmin so each screen decides cost visibility from the role, and invoiceLink
 * (the invoice-linked stock switch, addendum) so each screen shows link UI only when it is on.
 */
export default function InventarioGate({
  children,
}: {
  children: (ctx: { isAdmin: boolean; invoiceLink: boolean }) => ReactNode;
}) {
  const [state, setState] = useState<"loading" | "on" | "off">("loading");
  const [invoiceLink, setInvoiceLink] = useState(false);
  const { isAdmin, loading: roleLoading } = useCurrentRole();

  useEffect(() => {
    let active = true;
    getInventoryOptions().then((o) => {
      if (!active) return;
      setState(o.enabled ? "on" : "off");
      setInvoiceLink(o.invoice_link === true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (state === "loading" || roleLoading) return <p className="p-6 text-sm text-muted">Cargando…</p>;
  if (state === "off") return <p className="p-6 text-sm text-muted">Este módulo no está disponible.</p>;
  return <>{children({ isAdmin, invoiceLink })}</>;
}
