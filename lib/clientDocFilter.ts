// Clients list filter (F5). Derived only: a client "has documents" when at least one quote or invoice carries its id.
// No status field, no schema. Pure so it can be tested.
export type ClientDocFilter = "all" | "with" | "without"

export const CLIENT_DOC_FILTERS: ReadonlyArray<{ value: ClientDocFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "with", label: "Con documentos" },
  { value: "without", label: "Sin documentos" },
]

type HasId = { id: number | string }
type HasClientId = { client_id?: number | string | null }

/** Set of client ids (as strings) referenced by the given quotes and invoices. */
export function clientIdsWithDocuments(quotes: HasClientId[], invoices: HasClientId[]): Set<string> {
  const ids = new Set<string>()
  for (const d of [...quotes, ...invoices]) {
    if (d.client_id !== null && d.client_id !== undefined) ids.add(String(d.client_id))
  }
  return ids
}

export function filterClientsByDocuments<T extends HasId>(clients: T[], withDocs: Set<string>, mode: ClientDocFilter): T[] {
  if (mode === "all") return clients
  return clients.filter((c) => withDocs.has(String(c.id)) === (mode === "with"))
}

/** "Lista de Clientes (N)" for Todos; "(n de N)" when a filter narrows the list. */
export function clientCountLabel(shown: number, total: number, mode: ClientDocFilter): string {
  return mode === "all" ? `(${total})` : `(${shown} de ${total})`
}
