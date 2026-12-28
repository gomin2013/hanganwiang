import { MapPin } from "lucide-react"
import { MapLabels } from "@/components/map-labels"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router"

import { opensInPanel } from "@/components/job-panel"
import { Button } from "@/components/ui/button"
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  MarkerPopup,
  useMap,
} from "@/components/ui/map"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import { districtOf, nearestPlace, wageLabel, type DistrictId, type Job } from "@/mock/jobs"
import { unitKey } from "@/components/job-card"

type Bounds = { west: number; east: number; south: number; north: number }

const inBounds = (j: Pick<Job, "lat" | "lng">, b: Bounds) =>
  j.lng >= b.west && j.lng <= b.east && j.lat >= b.south && j.lat <= b.north

type Props = {
  jobs: Job[]
  activeId: string | null
  onHover: (id: string | null) => void
  district: DistrictId
  className?: string
  // "Job details" in a pin's popup: the quick-view panel on wide screens, else the job page.
  onOpen?: (id: string) => void
  children?: React.ReactNode
}

export function JobMap({ jobs, activeId, onHover, district, className, onOpen, children }: Props) {
  const { theme } = usePrefs()
  const d = districtOf(district)
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Map theme={theme} center={d.centre} zoom={d.zoom} minZoom={8} maxZoom={17}>
        <MapLabels />
        <FlyTo centre={d.centre} zoom={d.zoom} />
        <MapControls position="bottom-right" showZoom showLocate />
        <MapStatus jobs={jobs} />
        {jobs.map((job) => (
          <WagePin key={job.id} job={job} active={job.id === activeId} onHover={onHover} onOpen={onOpen} />
        ))}
      </Map>
      {children}
    </div>
  )
}

function WagePin({ job, active, onHover, onOpen }: { job: Job; active: boolean; onHover: (id: string | null) => void; onOpen?: (id: string) => void }) {
  const { lang, t } = usePrefs()
  const navigate = useNavigate()
  const tone = {
    daily: "bg-amber-500",
    parttime: "bg-violet-500",
    fulltime: "bg-primary",
  }[job.type]
  return (
    <MapMarker
      longitude={job.lng}
      latitude={job.lat}
      anchor="bottom"
      onMouseEnter={() => onHover(job.id)}
      onMouseLeave={() => onHover(null)}
    >
      <MarkerContent>
        <span
          className={cn(
            "pin flex items-center gap-1.5 rounded-full border bg-background py-1 pr-2.5 pl-1.5 text-xs font-semibold tabular shadow-[0_2px_8px_rgb(15_23_42/0.14)] transition-transform duration-150",
            active && "pin-active scale-110 border-primary bg-primary text-primary-foreground",
          )}
        >
          <span className={cn("size-2 rounded-full", active ? "bg-primary-foreground" : tone)} />
          {wageLabel(job, true)}
        </span>
      </MarkerContent>
      <MarkerPopup offset={popupOffset} className="w-64 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
        <p className="text-sm font-semibold">{job.title[lang]}</p>
        <p className="text-xs text-muted-foreground">
          {job.employer} · ต.{job.subdistrict}
        </p>
        <p className="mt-2 text-sm font-semibold tabular">
          {wageLabel(job)}
          <span className="font-normal text-muted-foreground">{t(unitKey[job.unit])}</span>
        </p>
        <Button size="sm" className="mt-3 w-full" onClick={(e) => (onOpen && opensInPanel(e) ? onOpen(job.code) : navigate(`/jobs/${job.code}`))}>
          {t("aboutJob")}
        </Button>
      </MarkerPopup>
    </MapMarker>
  )
}

// Picking another district moves the map there (the Map's center prop only sets the first view).
function FlyTo({ centre, zoom }: { centre: [number, number]; zoom: number }) {
  const { map, isLoaded } = useMap()
  useEffect(() => {
    if (map && isLoaded) map.flyTo({ center: centre, zoom, duration: 800 })
  }, [map, isLoaded, centre, zoom])
  return null
}

// What the map shows now: the nearest sub-district to its centre, and how many of the listed jobs are in view.
// ponytail: nearest of the pin centres we have (mock/jobs.ts), so it says "near"; use real boundaries if that is too loose.
function MapStatus({ jobs }: { jobs: Job[] }) {
  const { map, isLoaded } = useMap()
  const { lang, t } = usePrefs()
  const [view, setView] = useState<{ bounds: Bounds; near: ReturnType<typeof nearestPlace> } | null>(null)

  useEffect(() => {
    if (!map || !isLoaded) return
    const update = () => {
      const b = map.getBounds()
      const c = map.getCenter()
      setView({ bounds: { west: b.getWest(), east: b.getEast(), south: b.getSouth(), north: b.getNorth() }, near: nearestPlace(c.lat, c.lng) })
    }
    update()
    map.on("moveend", update)
    return () => {
      map.off("moveend", update)
    }
  }, [map, isLoaded])

  if (!view) return null
  const shown = jobs.filter((j) => inBounds(j, view.bounds)).length
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex justify-center">
      <p role="status" className="flex h-9 max-w-full items-center gap-2 rounded-full border bg-background px-3.5 text-sm whitespace-nowrap shadow-md">
        <MapPin className="size-4 shrink-0 text-primary" />
        {view.near && (
          <span className="truncate font-medium">
            {t("mapNear")} ต.{view.near.subdistrict}, {view.near.district.name[lang]}
          </span>
        )}
        {jobs.length > 0 && (
          <span className="text-muted-foreground tabular">
            {t("mapInView").replace("{n}", String(shown)).replace("{total}", String(jobs.length))}
          </span>
        )}
      </p>
    </div>
  )
}

// marker anchor = bottom of the pill (~28px tall, scale-110 when active): keep the popup clear of it
const popupOffset = {
  top: [0, 10],
  "top-left": [0, 10],
  "top-right": [0, 10],
  bottom: [0, -40],
  "bottom-left": [0, -40],
  "bottom-right": [0, -40],
  left: [52, -14],
  right: [-52, -14],
  center: [0, 0],
} satisfies Record<string, [number, number]>
