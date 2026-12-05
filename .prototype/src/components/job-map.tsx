import { Search } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"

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
import { CHIANG_SAEN, wageLabel, type Job } from "@/mock/jobs"
import { unitKey } from "@/components/job-card"

export type Bounds = { west: number; east: number; south: number; north: number }

export const inBounds = (j: Pick<Job, "lat" | "lng">, b: Bounds | null) =>
  !b || (j.lng >= b.west && j.lng <= b.east && j.lat >= b.south && j.lat <= b.north)

type Props = {
  jobs: Job[]
  activeId: string | null
  onHover: (id: string | null) => void
  onSearchArea: (b: Bounds) => void
  className?: string
}

export function JobMap({ jobs, activeId, onHover, onSearchArea, className }: Props) {
  const { theme } = usePrefs()
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Map theme={theme} center={CHIANG_SAEN} zoom={11.4} minZoom={8} maxZoom={17}>
        <MapControls position="bottom-right" showZoom showLocate />
        <SearchAreaButton onSearch={onSearchArea} />
        {jobs.map((job) => (
          <WagePin key={job.id} job={job} active={job.id === activeId} onHover={onHover} />
        ))}
      </Map>
    </div>
  )
}

function WagePin({ job, active, onHover }: { job: Job; active: boolean; onHover: (id: string | null) => void }) {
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
      <MarkerPopup className="w-64 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
        <p className="text-sm font-semibold">{job.title[lang]}</p>
        <p className="text-xs text-muted-foreground">
          {job.employer} · ต.{job.subdistrict}
        </p>
        <p className="mt-2 text-sm font-semibold tabular">
          {wageLabel(job)}
          <span className="font-normal text-muted-foreground">{t(unitKey[job.unit])}</span>
        </p>
        <Button size="sm" className="mt-3 w-full" onClick={() => navigate(`/c/jobs/${job.id}`)}>
          {t("aboutJob")}
        </Button>
      </MarkerPopup>
    </MapMarker>
  )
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
