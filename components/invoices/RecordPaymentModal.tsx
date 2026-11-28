"use client";

import { PAYMENT_METHODS } from "@/lib/paymentMethods";
import { businessToday } from "@/lib/dates";
import { es } from "@/lib/i18n/es";
import { useState } from "react";
import { createPayment } from "@/lib/invoiceApi";
import { Button } from "@/components/ui/button";
import { ModalShell } from "@/components/ui/modal-shell";

interface Props {
  invoiceId: number;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function RecordPaymentModal({
  invoiceId,
  open,
  onClose,
  onSuccess,
}: Props) {
  const today = businessToday(); // Santo Domingo date (E-05)

const [form, setForm] = useState({
  amount: "",
  method: "",
  notes: "",
  payment_date: today,  // ← added
});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("El monto debe ser mayor que cero.");
      return;
    }
    setLoading(true);

    try {
      await createPayment(invoiceId, {
        amount,
        method: form.method,
        notes: form.notes,
        payment_date: form.payment_date,  // ← added
      });

      setLoading(false);
      onSuccess();
      onClose();
    } catch (err) {
      // Show the backend reason (e.g. overpayment, closed invoice). The payment was NOT recorded.
      console.error("Payment error:", err);
      setError(err instanceof Error ? err.message : "No se pudo registrar el pago.");
      setLoading(false);
    }
  }

  return (
    <ModalShell
      title={es.fact.registrarPago}
      footer={
        <>
          <Button type="button" onClick={onClose} variant="outline">
            {es.fact.cancelar}
          </Button>

          <Button type="submit" form="record-payment-form" disabled={loading} variant="default">
            {loading ? es.cot.guardando : es.fact.registrarPago}
          </Button>
        </>
      }
    >
      <form id="record-payment-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">{es.fact.monto}</label>
          <input
            type="number"
            name="amount"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={handleChange}
            className="border p-2 rounded w-full"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">{es.fact.metodoPago}</label>
          <select
            name="method"
            value={form.method}
            onChange={handleChange}
            className="border p-2 rounded w-full bg-surface max-md:h-11"
            required
          >
            <option value="" disabled>Seleccione…</option>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium">{es.fact.fechaPago}</label>
          <input
            type="date"
            name="payment_date"
            value={form.payment_date}
            onChange={handleChange}
            className="border p-2 rounded w-full"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">{es.fact.notasOpcional}</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            className="border p-2 rounded w-full"
          />
        </div>

        {error && (
          <p role="alert" className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
    </ModalShell>
  );
}
