// "My account" lists for an employer with more than one place or person: other branches (besides the main one) and
// contacts. Saved on the business row (20261228040000_business_lists.sql); the post form offers them as pre-fills.
import { MapPin, Pencil, Plus, Trash2, UserRound } from "lucide-react"
import { useState } from "react"

import { MAX_BRANCHES, MAX_CONTACTS, LocationFields, type BizContact, type Place } from "@/components/business-fields"
import { ContactField } from "@/components/contact-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { contactValue } from "@/lib/contact"
import { L } from "@/lib/locale"
import { supabase } from "@/lib/supabase"
import { toast } from "@/lib/toast"
import { districtOf, type DistrictId } from "@/mock/jobs"

const where = (p: Place) => [p.subdistrict && `ต.${p.subdistrict}`, p.district && L(`อ.${districtOf(p.district).name.th}`, districtOf(p.district).name.en)].filter(Boolean).join(" ")

async function saveLists(bizId: string, patch: { branches?: Place[]; contacts?: BizContact[] }, ok: string) {
  const { error } = await supabase!.from("businesses").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", bizId)
  if (error) toast.error(L("บันทึกไม่สำเร็จ", "Could not save"), { description: error.message })
  else toast.success(ok)
  return !error
}

export function BranchesEditor({ bizId, main, initial }: { bizId: string; main: Place; initial: Place[] }) {
  const [list, setList] = useState(initial)
  const [open, setOpen] = useState<number | null>(null) // index being edited; list.length = a new one
  const [busy, setBusy] = useState(false)
  const store = async (next: Place[]) => {
    setBusy(true)
    const ok = await saveLists(bizId, { branches: next }, L("บันทึกสาขาแล้ว", "Branches saved"))
    setBusy(false)
    if (!ok) return
    setList(next)
    setOpen(null)
  }
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const f = new FormData(e.currentTarget)
    const s = (k: string) => String(f.get(k) ?? "").trim()
    const b: Place = { name: s("branchName"), district: (s("district") || null) as DistrictId | null, subdistrict: s("subdistrict") || null, lat: s("lat") ? Number(s("lat")) : null, lng: s("lng") ? Number(s("lng")) : null }
    store(open! < list.length ? list.map((x, i) => (i === open ? b : x)) : [...list, b])
  }
  return (
    <section className="mt-8">
      <h3 className="font-semibold">{L("สาขา", "Branches")} <span className="text-sm font-normal text-muted-foreground tabular">{list.length + 1}/{MAX_BRANCHES + 1}</span></h3>
      <p className="mt-1 text-sm text-muted-foreground">{L("มีหลายที่? บันทึกไว้ แล้วเลือกสาขาตอนลงประกาศ ชื่อ ตำบล และหมุดจะกรอกให้", "More than one place? Save them here and pick the branch when you post: name, sub-district and pin are filled in")}</p>
      <ul className="mt-4 grid gap-2">
        <li className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm">
          <MapPin className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1"><b className="font-medium">{main.name}</b> <span className="text-muted-foreground">· {where(main) || L("ยังไม่เลือกตำบล", "no sub-district yet")} · {L("ร้านหลัก (แก้ด้านบน)", "main (edit above)")}</span></span>
        </li>
        {list.map((b, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm">
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1"><b className="font-medium">{b.name}</b> <span className="text-muted-foreground">· {where(b) || "-"}{b.lat != null && L(" · ปักหมุดแล้ว", " · pinned")}</span></span>
            <Button size="icon" variant="ghost" className="size-8" aria-label={L("แก้ไข", "Edit")} onClick={() => setOpen(i)}><Pencil className="size-4" /></Button>
            <Button size="icon" variant="ghost" className="size-8" aria-label={L("ลบ", "Delete")} disabled={busy} onClick={() => store(list.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
          </li>
        ))}
      </ul>
      {open === null ? (
        list.length < MAX_BRANCHES && <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen(list.length)}><Plus className="size-4" />{L("เพิ่มสาขา", "Add a branch")}</Button>
      ) : (
        <form key={open} className="mt-3 grid gap-4 rounded-xl border p-4 sm:grid-cols-2" onSubmit={submit}>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="branchName">{L("ชื่อที่แสดงในประกาศ", "Name shown on listings")}</Label>
            <Input id="branchName" name="branchName" required maxLength={120} defaultValue={list[open]?.name ?? main.name} placeholder={L("เช่น ร้านหมูกระทะ สาขาบ้านแซว", "e.g. Mookata Restaurant, Ban Saeo branch")} className="h-10" />
          </div>
          <LocationFields defaults={list[open] ?? null} idPrefix="branch-" />
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" className="h-10" disabled={busy}>{L("บันทึกสาขา", "Save branch")}</Button>
            <Button type="button" variant="ghost" className="h-10" onClick={() => setOpen(null)}>{L("ยกเลิก", "Cancel")}</Button>
          </div>
        </form>
      )}
    </section>
  )
}

const blank: BizContact = { name: "", phone: "", line: "", messenger: "" }

export function ContactsEditor({ bizId, initial }: { bizId: string; initial: BizContact[] }) {
  const [list, setList] = useState<BizContact[]>(initial.length ? initial : [blank])
  const [busy, setBusy] = useState(false)
  const set = (i: number, k: keyof BizContact, v: string) => setList(list.map((c, j) => (j === i ? { ...c, [k]: v } : c)))
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const clean = list
      .filter((c) => c.phone.trim())
      .map((c) => ({ phone: c.phone.trim(), ...(c.name?.trim() && { name: c.name.trim() }), ...(contactValue("line", c.line) && { line: contactValue("line", c.line) }), ...(contactValue("messenger", c.messenger) && { messenger: contactValue("messenger", c.messenger) }) }))
    setBusy(true)
    await saveLists(bizId, { contacts: clean }, L("บันทึกผู้ติดต่อแล้ว", "Contacts saved"))
    setBusy(false)
  }
  return (
    <section className="mt-8">
      <h3 className="font-semibold">{L("ผู้ติดต่อ", "Contacts")} <span className="text-sm font-normal text-muted-foreground tabular">{list.length}/{MAX_CONTACTS}</span></h3>
      <p className="mt-1 text-sm text-muted-foreground">{L("คนที่ทีมงานติดต่อเรื่องประกาศได้ เลือกตอนลงประกาศ คนแรกจะถูกกรอกให้ก่อน ไม่แสดงบนเว็บ", "People the team can reach about a listing. Pick one when you post; the first is filled in by default. Not shown on the site")}</p>
      <form className="mt-4 grid gap-3" onSubmit={submit}>
        {list.map((c, i) => (
          <fieldset key={i} className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
            <legend className="flex items-center gap-1.5 px-1 text-sm font-medium"><UserRound className="size-4" />{i === 0 ? L("ผู้ติดต่อหลัก", "Main contact") : L(`ผู้ติดต่อ ${i + 1}`, `Contact ${i + 1}`)}</legend>
            <div className="grid gap-2">
              <Label htmlFor={`c${i}-name`}>{L("ชื่อผู้ติดต่อ", "Contact name")}</Label>
              <Input id={`c${i}-name`} maxLength={80} value={c.name ?? ""} onChange={(e) => set(i, "name", e.target.value)} placeholder={L("เช่น พี่นก", "e.g. Nok")} className="h-10" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`c${i}-phone`}>{L("เบอร์โทร", "Phone")}</Label>
              <Input id={`c${i}-phone`} type="tel" required pattern="\+?[0-9][0-9 \-]{7,14}" value={c.phone} onChange={(e) => set(i, "phone", e.target.value)} placeholder={L("เช่น 081 234 5678", "e.g. 081 234 5678")} className="h-10" />
            </div>
            <ContactField kind="line" name={`c${i}-line`} value={c.line ?? ""} onChange={(v) => set(i, "line", v)} mine={false} />
            <ContactField kind="messenger" name={`c${i}-messenger`} value={c.messenger ?? ""} onChange={(v) => set(i, "messenger", v)} mine={false} />
            {list.length > 1 && (
              <Button type="button" variant="ghost" size="sm" className="justify-self-start text-muted-foreground" onClick={() => setList(list.filter((_, j) => j !== i))}>
                <Trash2 className="size-4" />{L("ลบผู้ติดต่อนี้", "Remove this contact")}
              </Button>
            )}
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" className="h-10" disabled={busy}>{L("บันทึกผู้ติดต่อ", "Save contacts")}</Button>
          {list.length < MAX_CONTACTS && <Button type="button" variant="outline" className="h-10" onClick={() => setList([...list, blank])}><Plus className="size-4" />{L("เพิ่มผู้ติดต่อ", "Add a contact")}</Button>}
        </div>
      </form>
    </section>
  )
}
