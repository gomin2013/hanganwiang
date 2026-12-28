// Where the job is: district, sub-district and an optional exact pin. Used by the employer's "My account"
// (saved once in `businesses`) and by each listing form, which starts from those saved values.
import { MapPin, X } from "lucide-react"
import { useEffect, useState } from "react"

import { SelectField } from "@/components/select-field"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Map, MapControls, MapMarker, MarkerContent, useMap } from "@/components/ui/map"
import { useAuth } from "@/lib/auth"
import { L } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { districts, type DistrictId } from "@/mock/jobs"

export type Place = { name: string; district: DistrictId | null; subdistrict: string | null; lat: number | null; lng: number | null }
export type BizContact = { name?: string; phone: string; line?: string | null; messenger?: string | null }
// The main place is the row itself; branches = up to 4 more; contacts = up to 5 (the first is the default).
export type Business = Place & { branches: Place[]; contacts: BizContact[] }
export const MAX_BRANCHES = 4
export const MAX_CONTACTS = 5

// The signed-in employer's business (null = not saved yet) and team (ADR-019). bizId = the business row: the
// founder's account id, so without a team it is the user's own. teamIds = whose listings count as "ours".
// loading stays true until the first answer.
type BizState = { business: Business | null; loading: boolean; bizId: string; isAdmin: boolean; teamIds: string[] }
export function useBusiness() {
  const { session } = useAuth()
  const uid = session?.user.id ?? ""
  const [state, setState] = useState<BizState>({ business: null, loading: true, bizId: uid, isAdmin: true, teamIds: [uid] })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!uid || !supabase) return setState((s) => ({ ...s, loading: false }))
    const db = supabase
    let current = true
    ;(async () => {
      const { data: team } = await db.from("business_members").select("user_id,business_id,role")
      const rows = (team ?? []) as { user_id: string; business_id: string; role: string }[]
      const me = rows.find((r) => r.user_id === uid)
      const bizId = me?.business_id ?? uid
      const { data } = await db.from("businesses").select("name,district,subdistrict,lat,lng,branches,contacts").eq("id", bizId).maybeSingle()
      if (!current) return
      const teamIds = me ? rows.map((r) => r.user_id) : [uid]
      setState({ business: (data as Business | null) ?? null, loading: false, bizId, isAdmin: !me || me.role === "admin", teamIds })
    })()
    return () => {
      current = false
    }
  }, [uid, n])
  return { ...state, reload: () => setN((x) => x + 1) }
}

type Pin = { lat: number; lng: number } | null

// District + sub-district selects and the pin map. Writes form fields district, subdistrict, lat, lng.
// idPrefix: a second copy on the same page (a branch form under the main one).
export function LocationFields({ defaults, idPrefix = "" }: { defaults?: Partial<Place> | null; idPrefix?: string }) {
  const [district, setDistrict] = useState<DistrictId | "">(defaults?.district ?? "") // no default: a shop elsewhere would send the wrong one
  const [sub, setSub] = useState(defaults?.subdistrict ?? "")
  const [pin, setPin] = useState<Pin>(defaults?.lat != null && defaults?.lng != null ? { lat: defaults.lat, lng: defaults.lng } : null)
  const d = districts.find((x) => x.id === district)
  const subs = Object.keys(d?.subdistricts ?? {})
  // The chosen area (sub-district, else district, else the whole province). The map opens on the pin if there is one.
  const area = !d
    ? { lat: 20.1, lng: 100.05, zoom: 8.5 }
    : Object.hasOwn(d.subdistricts, sub)
      ? { lat: d.subdistricts[sub][0], lng: d.subdistricts[sub][1], zoom: 13 }
      : { lat: d.centre[1], lng: d.centre[0], zoom: d.zoom }
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}district`}>{L("อำเภอ", "District")}</Label>
        <SelectField
          id={`${idPrefix}district`}
          name="district"
          required
          value={district}
          onValueChange={(v) => (setDistrict(v as DistrictId), setSub(""), setPin(null))}
          placeholder={L("เลือกอำเภอ", "Choose a district")}
          options={districts.map((x) => ({ value: x.id, label: L(x.name.th, x.name.en) }))}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}subdistrict`}>{L("ตำบล", "Sub-district")}</Label>
        <SelectField
          key={district}
          id={`${idPrefix}subdistrict`}
          name="subdistrict"
          required
          disabled={!d}
          value={subs.includes(sub) ? sub : ""}
          onValueChange={(v) => (setSub(v), setPin(null))} // the old pin was for the old place
          placeholder={d ? L("เลือกตำบล", "Choose a sub-district") : L("เลือกอำเภอก่อน", "Choose a district first")}
          options={subs.map((s) => ({ value: s, label: s }))}
        />
      </div>
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">{L("ตำแหน่งบนแผนที่ (ถ้ามี)", "Exact place on the map (optional)")}</legend>
        <PinMap area={area} pin={pin} onPin={setPin} />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {pin
              ? L("ปักหมุดแล้ว · ลากหมุดเพื่อขยับ · หมุดนี้แสดงบนแผนที่ให้คนหางานเห็น", "Pinned · drag the pin to move it · job seekers see this pin on the map")
              : L("แตะบนแผนที่ตรงที่ตั้งร้าน · ไม่ปักก็ได้ หมุดจะอยู่กลางตำบล", "Tap the map where the business is · or skip it and the pin sits in the middle of the sub-district")}
          </span>
          {pin && (
            <Button type="button" size="sm" variant="ghost" className="h-7 px-2" onClick={() => setPin(null)}>
              <X className="size-3.5" />
              {L("เอาหมุดออก", "Remove pin")}
            </Button>
          )}
        </div>
        <input type="hidden" name="lat" value={pin ? pin.lat.toFixed(6) : ""} />
        <input type="hidden" name="lng" value={pin ? pin.lng.toFixed(6) : ""} />
      </fieldset>
    </>
  )
}

type Area = { lat: number; lng: number; zoom: number }

function PinMap({ area, pin, onPin }: { area: Area; pin: Pin; onPin: (p: Pin) => void }) {
  const { theme } = usePrefs()
  const [start] = useState(() => (pin ? { ...pin, zoom: 15 } : area))
  return (
    <div className="h-64 overflow-hidden rounded-xl border">
      <Map theme={theme} center={[start.lng, start.lat]} zoom={start.zoom} minZoom={8} maxZoom={18}>
        <FollowArea area={area} />
        <ClickToPin onPin={onPin} />
        <MapControls position="bottom-right" showZoom showLocate />
        {pin && (
          <MapMarker longitude={pin.lng} latitude={pin.lat} anchor="bottom" draggable onDragEnd={(p) => onPin({ lat: p.lat, lng: p.lng })}>
            <MarkerContent>
              <MapPin className="size-8 fill-primary text-primary-foreground drop-shadow" />
            </MarkerContent>
          </MapMarker>
        )}
      </Map>
    </div>
  )
}

// Fly to a newly chosen district / sub-district (not on first render, so a saved pin stays in view).
function FollowArea({ area }: { area: Area }) {
  const { map, isLoaded } = useMap()
  const key = `${area.lat},${area.lng},${area.zoom}`
  const [first] = useState(key)
  useEffect(() => {
    if (map && isLoaded && key !== first) map.flyTo({ center: [area.lng, area.lat], zoom: area.zoom, duration: 600 })
  }, [map, isLoaded, key]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

function ClickToPin({ onPin }: { onPin: (p: Pin) => void }) {
  const { map } = useMap()
  useEffect(() => {
    if (!map) return
    const click = (e: { lngLat: { lat: number; lng: number } }) => onPin({ lat: e.lngLat.lat, lng: e.lngLat.lng })
    map.on("click", click)
    return () => void map.off("click", click)
  }, [map, onPin])
  return null
}
