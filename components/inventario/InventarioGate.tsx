"use client";

import { useEffect, useState, type ReactNode } from "react";
import { getInventoryOptions } from "@/lib/inventoryApi";
import { useCurrentRole } from "@/lib/currentRole";

/**
 * Fail-closed gate for every inventory screen. Switch off, or the options call fails: the screen
 * renders a plain notice and nothing else (no data request is made beyond the options call).
 * children receives isAdmin so each screen decides cost visibility from the role.
 */
export default function InventarioGate({ children }: { children: (ctx: { isAdmin: boolean }) => ReactNode }) {
  const [state, setState] = useState<"loading" | "on" | "off">("loading");
  const { isAdmin, loading: roleLoading } = useCurrentRole();

  useEffect(() => {
    let active = true;
    getInventoryOptions().then((o) => {
      if (active) setState(o.enabled ? "on" : "off");
    });
    return () => {
      active = false;
    };
  }, []);

  if (state === "loading" || roleLoading) return <p className="p-6 text-sm text-muted">Cargando…</p>;
  if (state === "off") return <p className="p-6 text-sm text-muted">Este módulo no está disponible.</p>;
  return <>{children({ isAdmin })}</>;
}
