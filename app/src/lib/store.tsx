// Saved jobs: on this device only (localStorage). Saving needs a job seeker account (guests get the login).
// ponytail: move to a table when candidates ask to see them on another phone.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router"

import { done } from "@/lib/toast"
import { useAuth } from "@/lib/auth"
import { useLogin } from "@/zones/login"

type Store = { saved: Set<string>; toggleSaved: (id: string) => void }

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(() => new Set<string>(JSON.parse(localStorage.getItem("hw.saved") ?? "[]")))
  useEffect(() => localStorage.setItem("hw.saved", JSON.stringify([...saved])), [saved])
  const toggleSaved = (id: string) => {
    done(saved.has(id) ? "toastUnsaved" : "toastSaved")
    setSaved((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }
  return <StoreContext.Provider value={{ saved, toggleSaved }}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used inside StoreProvider")
  return ctx
}

// The bookmark button: a guest gets the job seeker login (and comes back here), a signed-in user saves.
export function useSaveToggle() {
  const { saved, toggleSaved } = useStore()
  const { session } = useAuth()
  const openLogin = useLogin()
  const here = useLocation()
  const toggle = (id: string) => (session ? toggleSaved(id) : openLogin("candidate", here.pathname + here.search))
  return { saved: session ? saved : new Set<string>(), toggleSaved: toggle }
}
