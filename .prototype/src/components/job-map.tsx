import { Search } from "lucide-react"
import { MapLabels } from "@/components/map-labels"
import { useEffect, useRef, useState } from "react"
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
import { districtOf, wageLabel, type DistrictId, type Job } from "@/mock/jobs"
import { unitKey } from "@/components/job-card"

export type Bounds = { west: number; east: number; south: number; north: number }

export const inBounds = (j: Pick<Job, "lat" | "lng">, b: Bounds | null) =>
  !b || (j.lng >= b.west && j.lng <= b.east && j.lat >= b.south && j.lat <= b.north)

type Props = {
  jobs: Job[]
  activeId: string | null
  onHover: (id: string | null) => void
  onSearchArea: (b: Bounds) => void
  district: DistrictId
  className?: string
  // "Job details" in a pin's popup: the quick-view panel on wide screens, else the job page.
  onOpen?: (id: string) => void
  children?: React.ReactNode
}

export function JobMap({ jobs, activeId, onHover, onSearchArea, district, className, onOpen, children }: Props) {
  const { theme } = usePrefs()
  const d = districtOf(district)
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Map theme={theme} center={d.centre} zoom={d.zoom} minZoom={8} maxZoom={17}>
        <MapLabels />
        <FlyTo centre={d.centre} zoom={d.zoom} />
        <MapControls position="bottom-right" showZoom showLocate />
        <SearchAreaButton onSearch={onSearchArea} />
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

// Appears after the user pans or zooms, like Booking / Agoda "Search this area".
function SearchAreaButton({ onSearch }: { onSearch: (b: Bounds) => void }) {
  const { map, isLoaded } = useMap()
  const { t } = usePrefs()
  const [moved, setMoved] = useState(false)
  const settled = useRef(false)

  useEffect(() => {
    if (!map || !isLoaded) return
    const onMove = (e: { originalEvent?: unknown }) => {
      // Only user gestures count, not the initial fit.
      if (settled.current && e.originalEvent) setMoved(true)
    }
    const t = setTimeout(() => (settled.current = true), 400)
    map.on("moveend", onMove)
    return () => {
      clearTimeout(t)
      map.off("moveend", onMove)
    }
  }, [map, isLoaded])

  if (!moved || !map) return null
  return (
    <div className="absolute inset-x-0 top-3 z-10 flex justify-center">
      <Button
        size="lg"
        className="h-10 rounded-full px-4 shadow-lg"
        onClick={() => {
          const b = map.getBounds()
          onSearch({ west: b.getWest(), east: b.getEast(), south: b.getSouth(), north: b.getNorth() })
          setMoved(false)
        }}
      >
        <Search className="size-4" />
        {t("searchThisArea")}
      </Button>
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
