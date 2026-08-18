"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { SearchIcon, XIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { AssessmentStatus } from "@/lib/types"
import { STATUS_LABELS } from "@/lib/derived"

export interface FilterOption {
  value: string
  label: string
}

export function FiltersBar({
  departments,
  supervisors,
  periods,
  showStatus = false,
}: {
  departments?: FilterOption[]
  supervisors?: FilterOption[]
  periods?: FilterOption[]
  showStatus?: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (!value || value === "all") {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  function clearAll() {
    router.push(pathname)
  }

  const hasFilters = searchParams.toString().length > 0

  const statusOptions: { value: AssessmentStatus; label: string }[] = [
    { value: "not_started", label: STATUS_LABELS.not_started },
    { value: "self_completed", label: STATUS_LABELS.self_completed },
    { value: "supervisor_completed", label: STATUS_LABELS.supervisor_completed },
    { value: "both_completed", label: STATUS_LABELS.both_completed },
  ]

  return (
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="w-full max-w-xs">
        <InputGroupInput
          placeholder="Search employee or number..."
          defaultValue={searchParams.get("q") || ""}
          onChange={(e) => setParam("q", e.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>

      {departments && (
        <Select defaultValue={searchParams.get("department") || "all"} onValueChange={(v) => setParam("department", v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All departments</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      {supervisors && (
        <Select defaultValue={searchParams.get("supervisor") || "all"} onValueChange={(v) => setParam("supervisor", v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Supervisor" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All supervisors</SelectItem>
              {supervisors.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      {periods && (
        <Select defaultValue={searchParams.get("period") || "all"} onValueChange={(v) => setParam("period", v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Appraisal period" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All periods</SelectItem>
              {periods.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      {showStatus && (
        <Select defaultValue={searchParams.get("status") || "all"} onValueChange={(v) => setParam("status", v)}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Assessment status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All statuses</SelectItem>
              {statusOptions.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          <XIcon data-icon="inline-start" />
          Clear filters
        </Button>
      )}
    </div>
  )
}
