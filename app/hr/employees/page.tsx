import { listDepartments, listEmployees, listSupervisors } from "@/lib/store"
import { EmployeesTable } from "./employees-table"

export default async function EmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; department?: string; status?: string }>
}) {
  const params = await searchParams
  const employees = listEmployees()
  const departments = listDepartments()
  const supervisors = listSupervisors()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Employees</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage staff records, departments, and supervisor assignments.
        </p>
      </div>

      <EmployeesTable
        employees={employees}
        departments={departments}
        supervisors={supervisors}
        initialQuery={params.q || ""}
        initialDepartment={params.department || "all"}
        initialStatus={params.status || "all"}
      />
    </div>
  )
}
