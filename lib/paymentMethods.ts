// Payment methods offered when recording a NEW payment (F6). Stored as the exact text shown here.
// Existing payments keep whatever spelling they were stored with: nothing rewrites stored values (receipts print methods as stored).
// The backend only requires a non-empty string (invoices/payments/models.py), so every value below is valid.
export const PAYMENT_METHODS = ["Transferencia", "Efectivo", "Cheque", "Tarjeta", "Otro"] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]
