// One styled dropdown for every form and filter (the shadcn Select), so no page falls back to the browser's
// native <select> list. name/required still go into the form: Radix renders a hidden native select for it.
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

type Props = {
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  value?: string
  defaultValue?: string
  onValueChange?: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  className?: string
  "aria-label"?: string
}

export function SelectField({ id, options, placeholder, className, "aria-label": ariaLabel, ...root }: Props) {
  return (
    <Select {...root}>
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn("h-10! w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
