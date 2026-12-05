// Inserts a listing into Supabase (supabase/migrations) through the REST API with the publishable key.
// RLS allows insert only. Without the env vars, dev logs the row and pretends to succeed.
import { toRow } from "./listing"

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export async function submitListing(data: FormData) {
  const row = toRow(data)
  if (!row) return // honeypot
  if (!url || !key) {
    if (import.meta.env.DEV) {
      console.info("[submitListing] no Supabase env, row:", row)
      return
    }
    throw new Error("Supabase env is not set")
  }
  const res = await fetch(`${url}/rest/v1/listings`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
  })
  if (!res.ok) throw new Error(`insert failed: ${res.status}`)
}
