/**
 * Invoice-linked stock flag (Step 2, plan D-c). Pure: decides whether "Se descuenta por factura" can be set,
 * and states why not. The backend re-checks every rule; this only tells the user what to fix before saving.
 */

export interface FlagSubject {
  product_id: number | null;
  tracks_lots: boolean;
  is_active: boolean;
}

export interface FlagAvailability {
  available: boolean;
  /** Spanish reason shown next to the control when it is not available. Null when available. */
  reason: string | null;
}

export const FLAG_LABEL = "Se descuenta por factura";

export function flagAvailability(subject: FlagSubject): FlagAvailability {
  if (subject.product_id == null) {
    return { available: false, reason: "Vincule el artículo a un producto del catálogo para usar esta opción." };
  }
  if (subject.tracks_lots) {
    return { available: false, reason: "Un artículo con control de lote no se descuenta por factura." };
  }
  if (!subject.is_active) {
    return { available: false, reason: "Solo un artículo activo se descuenta por factura." };
  }
  return { available: true, reason: null };
}
