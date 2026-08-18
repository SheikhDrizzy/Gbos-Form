"use client"

import { PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { DepartmentDialog } from "./department-dialog"
import { toggleDepartmentStatusAction } from "./actions"
import type { Department } from "@/lib/types"

export function DepartmentRowActions({ department }: { department: Department }) {
  return (
    <div className="flex items-center justify-end gap-3">
      <div className="flex items-center gap-2">
        <Switch
          checked={department.status === "active"}
          onCheckedChange={(checked) => toggleDepartmentStatusAction(department.id, checked ? "active" : "inactive")}
          aria-label={`Toggle status for ${department.name}`}
        />
      </div>
      <DepartmentDialog
        department={department}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${department.name}`}>
            <PencilIcon />
          </Button>
        }
      />
    </div>
  )
}
