import { listSupervisors, listDepartments, employeesOfSupervisor } from "@/lib/store"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { UsersIcon } from "lucide-react"
import { EntityStatusBadge } from "@/components/hr/status-badge"
import { SupervisorDialog } from "./supervisor-dialog"
import { SupervisorRowActions } from "./supervisor-row-actions"

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default function SupervisorsPage() {
  const supervisors = listSupervisors()
  const departments = listDepartments()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Supervisors</h1>
          <p className="text-sm text-muted-foreground">Manage supervisors who review employee performance appraisals.</p>
        </div>
        <SupervisorDialog departments={departments} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Supervisors</CardTitle>
        </CardHeader>
        <CardContent>
          {supervisors.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>No supervisors yet</EmptyTitle>
                <EmptyDescription>Add a supervisor to start assigning them to employees.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Direct Reports</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {supervisors.map((sup) => {
                  const dept = departments.find((d) => d.id === sup.departmentId)
                  const reports = employeesOfSupervisor(sup.id).length
                  return (
                    <TableRow key={sup.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9">
                            <AvatarFallback>{initials(sup.name)}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col gap-0.5">
                            <span className="font-medium text-foreground">{sup.name}</span>
                            <span className="text-xs text-muted-foreground">{sup.designation}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{dept?.name || "-"}</TableCell>
                      <TableCell>{reports}</TableCell>
                      <TableCell>
                        <EntityStatusBadge status={sup.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <SupervisorRowActions supervisor={sup} departments={departments} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
