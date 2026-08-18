import { listDepartments, listEmployees, listSupervisors } from "@/lib/store"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { Building2Icon } from "lucide-react"
import { EntityStatusBadge } from "@/components/hr/status-badge"
import { DepartmentDialog } from "./department-dialog"
import { DepartmentRowActions } from "./department-row-actions"

export default function DepartmentsPage() {
  const departments = listDepartments()
  const employees = listEmployees()
  const supervisors = listSupervisors()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Departments</h1>
          <p className="text-sm text-muted-foreground">Manage the organizational departments used across GBoS.</p>
        </div>
        <DepartmentDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Departments</CardTitle>
        </CardHeader>
        <CardContent>
          {departments.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Building2Icon />
                </EmptyMedia>
                <EmptyTitle>No departments yet</EmptyTitle>
                <EmptyDescription>Create your first department to start organizing employees.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Employees</TableHead>
                  <TableHead>Supervisors</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((dept) => {
                  const empCount = employees.filter((e) => e.departmentId === dept.id).length
                  const supCount = supervisors.filter((s) => s.departmentId === dept.id).length
                  return (
                    <TableRow key={dept.id}>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-foreground">{dept.name}</span>
                          {dept.description ? (
                            <span className="text-xs text-muted-foreground">{dept.description}</span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{dept.code}</TableCell>
                      <TableCell>{empCount}</TableCell>
                      <TableCell>{supCount}</TableCell>
                      <TableCell>
                        <EntityStatusBadge status={dept.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <DepartmentRowActions department={dept} />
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
