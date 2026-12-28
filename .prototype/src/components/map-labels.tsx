import type { ExpressionSpecification } from "maplibre-gl"
import { useEffect } from "react"

import { useMap } from "@/components/ui/map"
import { usePrefs } from "@/lib/prefs"
import { districts } from "@/mock/jobs"

// Map place names follow the app language: Thai → the local name (Thai in Thailand), anything else → English
// (the map data has no Lao / Burmese names here), except our own districts, which we have translated. Re-applied after every style load
// (theme switch), since a new style brings back CARTO's own labels.
// The map calls the town "เชียงราย"; our district is "เมืองเชียงราย" (Mueang = the province's central district).
const town = (name: string) => name.replace(/^(เมือง|ເມືອງ)/, "").replace(/မြို့$/, "")

export function MapLabels() {
  const { map, isLoaded } = useMap()
  const { lang } = usePrefs()
  useEffect(() => {
    if (!map || !isLoaded) return
    const name: ExpressionSpecification =
      lang === "th"
        ? ["coalesce", ["get", "name:th"], ["get", "name"], ["get", "name:en"]]
        : ["coalesce", ["get", "name:en"], ["get", "name"]]
    const places: ExpressionSpecification =
      lang === "lo" || lang === "my"
        ? (["match", ["get", "name"], ...districts.flatMap((d) => [town(d.name.th), town(d.name[lang])]), name] as unknown as ExpressionSpecification)
        : name
    for (const layer of map.getStyle().layers) {
      if (layer.type !== "symbol") continue
      const field = JSON.stringify(map.getLayoutProperty(layer.id, "text-field") ?? "")
      if (field.includes('"name')) map.setLayoutProperty(layer.id, "text-field", layer["source-layer"] === "places" ? places : name)
    }
  }, [map, isLoaded, lang])
  return null
}
