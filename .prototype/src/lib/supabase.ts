import { createClient } from "@supabase/supabase-js"

// Publishable key: safe in the browser, RLS decides what each role may do (supabase/migrations).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null
