import { Badge } from "@/components/ui/badge"
import type { AppraisalPeriodStatus, AssessmentStatus, EntityStatus } from "@/lib/types"
import { STATUS_LABELS } from "@/lib/derived"
import { cn } from "@/lib/utils"

export function EntityStatusBadge({ status }: { status: EntityStatus }) {
  return (
    <Badge variant={status === "active" ? "default" : "secondary"} className={cn(status === "active" && "bg-primary")}>
      {status === "active" ? "Active" : "Inactive"}
    </Badge>
  )
}

export function PeriodStatusBadge({ status }: { status: AppraisalPeriodStatus }) {
  const variant = status === "open" ? "default" : status === "closed" ? "secondary" : "outline"
  const label = status === "open" ? "Open" : status === "closed" ? "Closed" : "Draft"
  return <Badge variant={variant}>{label}</Badge>
}

export function AssessmentStatusBadge({ status }: { status: AssessmentStatus }) {
  const variant = status === "both_completed" ? "default" : status === "not_started" ? "outline" : "secondary"
  return <Badge variant={variant}>{STATUS_LABELS[status]}</Badge>
}
