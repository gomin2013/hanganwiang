// Business team (ADR-019): up to 5 employer accounts share one business, its listings and applicants.
// Admins edit the business and the team; members post, edit and close listings and see applicants.
// Joining is by a one-time invite link (/employer/join/<code>, 7 days). Rules live in 20261228050000_business_team.sql.
import { Copy, Crown, LogOut, Trash2, UserPlus, Users } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { useBusiness } from "@/components/business-fields"
import { copyLink } from "@/components/share-menu"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { routerBase, L } from "@/lib/locale"
import { supabase } from "@/lib/supabase"
import { toast } from "@/lib/toast"

const MAX_TEAM = 5
type Member = { user_id: string; role: "admin" | "member"; label: string | null; joined_at: string; founder: boolean }
type Invite = { code: string; role: "admin" | "member"; expires_at: string }

const roleLabel = { admin: L("แอดมิน", "Admin"), member: L("สมาชิก", "Member") }
const inviteUrl = (code: string) => `${location.origin}${routerBase}/employer/join/${code}`
const day = (iso: string) => new Date(iso).toLocaleDateString(L("th-TH", "en-GB"), { day: "numeric", month: "short" })

const errors: Record<string, string> = {
  team_full: L("ทีมเต็มแล้ว (สูงสุด 5 บัญชี รวมลิงก์เชิญที่ยังไม่หมดอายุ)", "The team is full (5 accounts, counting open invites)"),
  invite_invalid: L("ลิงก์เชิญนี้ใช้ไม่ได้: หมดอายุ ถูกยกเลิก หรือใช้ไปแล้ว ขอลิงก์ใหม่จากแอดมินของร้าน", "This invite link no longer works: it expired, was cancelled or was used. Ask the business admin for a new one"),
  already_member: L("คุณอยู่ในร้านนี้แล้ว", "You are already on this team"),
  not_employer: L("ลิงก์เชิญใช้กับบัญชีนายจ้างเท่านั้น", "Invite links are for employer accounts only"),
  has_listings: L(
    "บัญชีนี้ลงประกาศหรือส่งคำขอลงประกาศไว้แล้ว จึงย้ายเข้าร้านอื่นไม่ได้ (ประกาศอยู่กับบัญชีที่ลง) · ใช้บัญชีนายจ้างอีกบัญชี (อีเมลอื่น) เปิดลิงก์นี้ หรือแจ้ง \"ติดต่อทีมงาน\" ให้ลบบัญชีนี้ แล้วสมัครใหม่จากลิงก์เชิญ",
    "This account already posted a listing or sent a listing request, so it can't move to another business (listings stay with the account that posted them) · Open this link with another employer account (another email), or ask us through \"Contact the team\" to delete this account, then sign up again from the invite link",
  ),
  has_business: L(
    "บัญชีนี้อยู่ในทีมของร้านอื่น ออกจากร้านเดิมก่อน (หน้า \"ทีมร้าน\") แล้วเปิดลิงก์นี้อีกครั้ง",
    "This account is on another business's team. Leave it first (the \"Team\" page), then open this link again",
  ),
}
const errorText = (m: string) => errors[Object.keys(errors).find((k) => m.includes(k)) ?? ""] ?? m

export function TeamPage() {
  const uid = useAuth().session?.user.id
  const { business, loading, isAdmin, reload } = useBusiness()
  const [members, setMembers] = useState<Member[]>([])
  const [invites, setInvites] = useState<Invite[]>([])
  const [n, setN] = useState(0)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    if (!business) return
    supabase!.rpc("team_members").then(({ data }) => setMembers((data ?? []) as Member[]))
    if (isAdmin)
      supabase!
        .from("business_invites")
        .select("code,role,expires_at")
        .gt("expires_at", new Date().toISOString())
        .order("created_at")
        .then(({ data }) => setInvites((data ?? []) as Invite[]))
  }, [business, isAdmin, n])

  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    setBusy(true)
    const { error } = await fn()
    setBusy(false)
    if (error) {
      toast.error(L("ทำไม่สำเร็จ", "Could not do that"), { description: errorText(error.message) })
      return false
    }
    toast.success(ok)
    setN((x) => x + 1)
    return true
  }
  const invite = (role: Invite["role"]) => run(() => supabase!.rpc("create_invite", { invite_role: role }), L("สร้างลิงก์เชิญแล้ว คัดลอกส่งให้คนที่จะเชิญ", "Invite link made. Copy it and send it to the person"))
  const cancel = (code: string) => run(() => supabase!.from("business_invites").delete().eq("code", code), L("ยกเลิกลิงก์เชิญแล้ว", "Invite cancelled"))
  const setRole = (m: Member, role: Member["role"]) => run(() => supabase!.rpc("set_member_role", { member: m.user_id, new_role: role }), L("เปลี่ยนสิทธิ์แล้ว", "Role changed"))
  const remove = async (m: Member, me: boolean) => {
    if (!confirm(me ? L("ออกจากร้านนี้?", "Leave this business?") : L(`เอา ${m.label ?? ""} ออกจากร้าน?`, `Remove ${m.label ?? ""} from the business?`))) return
    const ok = await run(() => supabase!.rpc("remove_member", { member: m.user_id }), me ? L("ออกจากร้านแล้ว", "You left the business") : L("เอาออกจากร้านแล้ว", "Removed from the business"))
    if (!ok || !me) return
    reload()
    navigate("/employer/profile")
  }

  const open = members.length + invites.length
  return (
    <div className="mx-auto w-full max-w-3xl p-4 lg:p-6">
      <h2 className="text-xl font-semibold">{L("ทีมร้าน", "Business team")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {L(
          "ร้านเดียวใช้ได้หลายบัญชี (สูงสุด 5) · แอดมิน: แก้ข้อมูลร้าน สาขา ผู้ติดต่อ และเชิญ/เอาคนออก · สมาชิก: ลงประกาศ แก้/ปิดประกาศของร้าน ดูผู้สมัคร",
          "One business, up to 5 accounts · Admins: edit the business, branches and contacts, invite and remove people · Members: post, edit and close the business's listings, see applicants",
        )}
      </p>
      {!loading && !business && (
        <p className="mt-6 rounded-xl border p-4 text-sm">
          {L("บันทึกข้อมูลร้านที่ ", "Save your business in ")}
          <Link to="/employer/profile" className="font-medium text-brand underline">{L("บัญชีของฉัน", "My account")}</Link>
          {L(" ก่อน แล้วเชิญคนมาร่วมร้านได้ · ถ้าได้ลิงก์เชิญจากร้านอื่น เปิดลิงก์นั้นได้เลย", " first, then invite people · Got an invite link from another business? Just open it")}
        </p>
      )}
      {business && (
        <>
          <h3 className="mt-6 flex items-center gap-2 font-semibold">
            <Users className="size-4" aria-hidden />
            {business.name} <span className="text-sm font-normal text-muted-foreground">{members.length}/{MAX_TEAM}</span>
          </h3>
          <ul className="mt-3 divide-y rounded-xl border">
            {members.map((m) => {
              const me = m.user_id === uid
              return (
                <li key={m.user_id} className="flex flex-wrap items-center gap-2 p-3">
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {m.label ?? "-"}
                    {me && <span className="ml-1 text-sm font-normal text-muted-foreground">{L("(คุณ)", "(you)")}</span>}
                  </span>
                  {m.founder && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Crown className="size-3.5" aria-hidden />
                      {L("ผู้สร้างร้าน", "Founder")}
                    </span>
                  )}
                  <Badge variant={m.role === "admin" ? "default" : "secondary"}>{roleLabel[m.role]}</Badge>
                  {isAdmin && !m.founder && !me && (
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setRole(m, m.role === "admin" ? "member" : "admin")}>
                      {m.role === "admin" ? L("ตั้งเป็นสมาชิก", "Make member") : L("ตั้งเป็นแอดมิน", "Make admin")}
                    </Button>
                  )}
                  {!m.founder && (isAdmin || me) && (
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => remove(m, me)} aria-label={me ? L("ออกจากร้าน", "Leave") : L("เอาออก", "Remove")}>
                      {me ? <LogOut className="size-4" aria-hidden /> : <Trash2 className="size-4" aria-hidden />}
                      {me && L("ออกจากร้าน", "Leave")}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
          {isAdmin && (
            <>
              <h3 className="mt-8 font-semibold">{L("เชิญคนเข้าร้าน", "Invite people")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {L(
                  "สร้างลิงก์แล้วส่งให้คนนั้นทาง LINE หรือ Messenger · ใช้ได้ครั้งเดียว ภายใน 7 วัน · คนที่ได้ลิงก์ต้องเข้าด้วยบัญชีนายจ้างที่ยังไม่มีประกาศ",
                  "Make a link and send it over LINE or Messenger · Works once, within 7 days · The person opens it with an employer account that has no listings yet",
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" disabled={busy || open >= MAX_TEAM} onClick={() => invite("member")}>
                  <UserPlus className="size-4" aria-hidden />
                  {L("เชิญสมาชิก", "Invite a member")}
                </Button>
                <Button variant="outline" disabled={busy || open >= MAX_TEAM} onClick={() => invite("admin")}>
                  <UserPlus className="size-4" aria-hidden />
                  {L("เชิญแอดมิน", "Invite an admin")}
                </Button>
              </div>
              {invites.length > 0 && (
                <ul className="mt-3 divide-y rounded-xl border">
                  {invites.map((i) => (
                    <li key={i.code} className="flex flex-wrap items-center gap-2 p-3 text-sm">
                      <Badge variant="secondary">{roleLabel[i.role]}</Badge>
                      <code className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{inviteUrl(i.code)}</code>
                      <span className="text-xs text-muted-foreground">{L(`ถึง ${day(i.expires_at)}`, `until ${day(i.expires_at)}`)}</span>
                      <Button size="sm" variant="outline" onClick={() => copyLink(inviteUrl(i.code))}>
                        <Copy className="size-4" aria-hidden />
                        {L("คัดลอกลิงก์", "Copy link")}
                      </Button>
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => cancel(i.code)} aria-label={L("ยกเลิกลิงก์เชิญ", "Cancel invite")}>
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

// /employer/join/<code>: what the invite is for, then join. A solo business with no listings can be dropped to join.
export function JoinPage() {
  const { code = "" } = useParams()
  const { business, loading, bizId, teamIds, reload } = useBusiness()
  const [info, setInfo] = useState<{ business: string; role: Invite["role"] } | null | undefined>(undefined)
  const [drop, setDrop] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    supabase!.rpc("invite_info", { invite_code: code }).then(({ data }) => setInfo(((data ?? []) as { business: string; role: Invite["role"] }[])[0] ?? null))
  }, [code])
  const solo = !!business && teamIds.length === 1 && teamIds[0] === bizId // their own business, nobody else on it
  const join = async () => {
    setBusy(true)
    const { error } = await supabase!.rpc("accept_invite", { invite_code: code, drop_own: drop })
    setBusy(false)
    if (error) return setError(errorText(error.message))
    toast.success(L(`เข้าร่วม ${info?.business ?? ""} แล้ว`, `You joined ${info?.business ?? ""}`))
    reload()
    navigate("/employer/team")
  }
  return (
    <div className="mx-auto w-full max-w-lg p-4 lg:p-6">
      <h2 className="text-xl font-semibold">{L("ลิงก์เชิญเข้าร้าน", "Business invite")}</h2>
      {info === null && <p className="mt-4 text-sm">{errors.invite_invalid}</p>}
      {info && !loading && (
        <div className="mt-4 rounded-xl border p-4">
          <p>
            {L("คุณได้รับเชิญเข้าร่วม", "You are invited to join")} <b>{info.business}</b> {L("ในฐานะ", "as")} <b>{roleLabel[info.role]}</b>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {info.role === "admin"
              ? L("แอดมิน: ลงประกาศ ดูผู้สมัคร แก้ข้อมูลร้าน และเชิญ/เอาคนออกได้", "Admin: post, see applicants, edit the business, invite and remove people")
              : L("สมาชิก: ลงประกาศ แก้/ปิดประกาศของร้าน และดูผู้สมัครได้", "Member: post, edit and close the business's listings, see applicants")}
          </p>
          {solo && (
            <label className="mt-4 flex items-start gap-2 rounded-lg bg-muted p-3 text-sm">
              <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={drop} onChange={(e) => setDrop(e.target.checked)} />
              <span>
                {L(
                  `บัญชีนี้มีข้อมูลร้าน "${business!.name}" อยู่แล้ว · ลบข้อมูลร้านของฉัน (ชื่อ สาขา ผู้ติดต่อ) แล้วใช้ร้านที่เชิญแทน`,
                  `This account already has the business "${business!.name}" · Delete my business details (name, branches, contacts) and use the inviting business instead`,
                )}
              </span>
            </label>
          )}
          {error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}
          <Button className="mt-4" disabled={busy || (solo && !drop)} onClick={join}>
            {L("เข้าร่วมร้าน", "Join the business")}
          </Button>
        </div>
      )}
    </div>
  )
}
