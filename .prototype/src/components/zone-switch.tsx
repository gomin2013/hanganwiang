import { ArrowLeftRight } from "lucide-react"
import { useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { usePrefs } from "@/lib/prefs"

// Prototype-only helper to jump between the three zones.
export function ZoneSwitch({ current }: { current: "candidate" | "recruiter" | "admin" }) {
  const { t } = usePrefs()
  const navigate = useNavigate()
  const zones = [
    { id: "candidate", label: t("zoneCandidate"), to: "/c" },
    { id: "recruiter", label: t("zoneRecruiter"), to: "/r" },
    { id: "admin", label: t("zoneAdmin"), to: "/a" },
  ] as const
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <ArrowLeftRight className="size-3.5" />
          <span className="sr-only sm:not-sr-only">{zones.find((z) => z.id === current)!.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Prototype</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {zones.map((z) => (
          <DropdownMenuItem key={z.id} disabled={z.id === current} onSelect={() => navigate(z.to)}>
            {z.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
