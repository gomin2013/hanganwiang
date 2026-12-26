import type { ExpressionSpecification } from "maplibre-gl"
import { useEffect } from "react"

import { useMap } from "@/components/ui/map"
import { usePrefs } from "@/lib/prefs"

// Map place names follow the app language: Thai → the local name (Thai in Thailand), anything else → English
// (OpenStreetMap has no Lao / Burmese names for most places here). Re-applied after every style load
// (theme switch), since a new style brings back CARTO's own labels.
export function MapLabels() {
  const { map, isLoaded } = useMap()
  const { lang } = usePrefs()
  useEffect(() => {
    if (!map || !isLoaded) return
    const name: ExpressionSpecification =
      lang === "th"
        ? ["coalesce", ["get", "name:th"], ["get", "name"], ["get", "name:en"]]
        : ["coalesce", ["get", "name:en"], ["get", "name"]]
    for (const layer of map.getStyle().layers) {
      if (layer.type !== "symbol") continue
      const field = JSON.stringify(map.getLayoutProperty(layer.id, "text-field") ?? "")
      if (field.includes('"name')) map.setLayoutProperty(layer.id, "text-field", name)
    }
  }, [map, isLoaded, lang])
  return null
}
