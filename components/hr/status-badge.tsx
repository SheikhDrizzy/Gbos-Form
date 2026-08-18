import { Badge } from "@/components/ui/badge"
import { STATUS_LABELS, type AppraisalPeriodStatus, type AssessmentStatus, type EntityStatus } from "@/lib/types"

export function EntityStatusBadge({ status }: { status: EntityStatus }) {
  return (
    <Badge variant={status === "active" ? "default" : "secondary"}>{status === "active" ? "Active" : "Inactive"}</Badge>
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
