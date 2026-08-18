"use client"

import { PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { SupervisorDialog } from "./supervisor-dialog"
import { toggleSupervisorStatusAction } from "./actions"
import type { Department, Supervisor } from "@/lib/types"

export function SupervisorRowActions({
  supervisor,
  departments,
}: {
  supervisor: Supervisor
  departments: Department[]
}) {
  return (
    <div className="flex items-center justify-end gap-3">
      <Switch
        checked={supervisor.status === "active"}
        onCheckedChange={(checked) => toggleSupervisorStatusAction(supervisor.id, checked ? "active" : "inactive")}
        aria-label={`Toggle status for ${supervisor.name}`}
      />
      <SupervisorDialog
        departments={departments}
        supervisor={supervisor}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${supervisor.name}`}>
            <PencilIcon />
          </Button>
        }
      />
    </div>
  )
}
