// "Send résumé" on a job (replaces calling the employer, ADR-014). Only a job seeker whose published résumé the
// team approved can apply (RLS checks it too); everyone else is told the next step.
import { Check, FileText, LogIn, Send } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"

import { done } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { usePrefs } from "@/lib/prefs"
import type { Resume } from "@/lib/resumes"
import { supabase } from "@/lib/supabase"
import { useLogin } from "@/zones/login"

export function ApplyButton({ jobId, className }: { jobId: string; className?: string }) {
  const { t } = usePrefs()
  const { session, role } = useAuth()
  const openLogin = useLogin()
  const here = useLocation()
  const [review, setReview] = useState<Resume["review"] | "missing" | null>(null)
  const [applied, setApplied] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const uid = session?.user.id

  useEffect(() => {
    if (!uid || role !== "candidate") return
    supabase!
      .from("resumes")
      .select("published,review")
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => setReview(!data ? "missing" : data.published ? data.review : "none"))
    supabase!
      .from("applications")
      .select("id")
      .eq("listing_id", Number(jobId))
      .maybeSingle()
      .then(({ data }) => setApplied(!!data))
  }, [uid, role, jobId])

  // Employers and the team do not apply.
  if (session && role !== "candidate") return null
  if (!session)
    return (
      <Button size="lg" className={className} onClick={() => openLogin("candidate", here.pathname + here.search)}>
        <LogIn className="size-4" />
        {t("applySignIn")}
      </Button>
    )
  if (applied)
    return (
      <Button size="lg" className={className} variant="secondary" asChild>
        <Link to="/account/applications">
          <Check className="size-4" />
          {t("applied")}
        </Link>
      </Button>
    )
  if (review === null) return <Button size="lg" className={className} disabled>{t("applySend")}</Button>
  if (review !== "approved")
    return (
      <div className="grid flex-1 gap-2">
        <p className="text-sm text-muted-foreground">
          {review === "pending" ? t("applyPending") : review === "rejected" ? t("applyRejected") : t("applyNeedResume")}
        </p>
        <Button asChild size="lg" variant="outline" className={className}>
          <Link to="/account/resume">
            <FileText className="size-4" />
            {t("makeResume")}
          </Link>
        </Button>
      </div>
    )

  const apply = async () => {
    setBusy(true)
    setError("")
    const { error } = await supabase!.from("applications").insert({ listing_id: Number(jobId) })
    setBusy(false)
    if (error) setError(error.message)
    else (setApplied(true), done("toastApplied"))
  }
  return (
    <div className="grid flex-1 gap-1.5">
      <Button size="lg" className={className} disabled={busy} onClick={apply}>
        <Send className="size-4" />
        {t("applySend")}
      </Button>
      <p className="text-xs text-muted-foreground">{error || t("applyShares")}</p>
    </div>
  )
}
