// Prototype state: in memory only, resets on reload. No backend.
import { createContext, useContext, useState, type ReactNode } from "react"

import { applications as seedApps, tickets as seedTickets, type Application, type Stage, type Ticket } from "@/mock/people"

type CandidateApp = { jobId: string; status: "stSent" | "stViewed" | "stShortlist" | "stInterview" | "stClosed"; days: number }

type Store = {
  saved: Set<string>
  toggleSaved: (id: string) => void
  myApps: CandidateApp[]
  apply: (jobId: string) => void
  pipeline: Application[]
  moveApp: (id: string, stage: Stage) => void
  tickets: Ticket[]
  addTicket: (t: Omit<Ticket, "id" | "hoursAgo" | "status">) => void
  setTicketStatus: (id: string, status: Ticket["status"]) => void
  unlocked: Set<string>
  unlock: (candidateId: string) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(new Set(["j101", "j108"]))
  const [myApps, setMyApps] = useState<CandidateApp[]>([
    { jobId: "j102", status: "stViewed", days: 2 },
    { jobId: "j109", status: "stShortlist", days: 4 },
    { jobId: "j113", status: "stClosed", days: 9 },
  ])
  const [pipeline, setPipeline] = useState(seedApps)
  const [tickets, setTickets] = useState(seedTickets)
  const [unlocked, setUnlocked] = useState(new Set(["c6"]))

  const value: Store = {
    saved,
    toggleSaved: (id) =>
      setSaved((s) => {
        const n = new Set(s)
        if (n.has(id)) n.delete(id)
        else n.add(id)
        return n
      }),
    myApps,
    apply: (jobId) =>
      setMyApps((a) => (a.some((x) => x.jobId === jobId) ? a : [{ jobId, status: "stSent", days: 0 }, ...a])),
    pipeline,
    moveApp: (id, stage) => setPipeline((p) => p.map((a) => (a.id === id ? { ...a, stage } : a))),
    tickets,
    addTicket: (t) =>
      setTickets((all) => [{ ...t, id: `t${all.length + 1}`, hoursAgo: 0, status: "new" }, ...all]),
    setTicketStatus: (id, status) => setTickets((all) => all.map((t) => (t.id === id ? { ...t, status } : t))),
    unlocked,
    // Trial phase: unlocking a phone number is free, no credits.
    unlock: (cid) => setUnlocked((u) => new Set(u).add(cid)),
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used inside StoreProvider")
  return ctx
}
