"use client"

import { useMemo, useState, useTransition } from "react"
import { SearchIcon, PencilIcon, PowerIcon, PowerOffIcon } from "lucide-react"
import { InputGroup, InputGroupInput, InputGroupAddon } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { EmployeeDialog } from "./employee-dialog"
import { toggleEmployeeStatusAction } from "./actions"
import type { Department, Employee, Supervisor } from "@/lib/types"
import { UsersIcon } from "lucide-react"

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function EmployeesTable({
  employees,
  departments,
  supervisors,
  initialQuery,
  initialDepartment,
  initialStatus,
}: {
  employees: Employee[]
  departments: Department[]
  supervisors: Supervisor[]
  initialQuery: string
  initialDepartment: string
  initialStatus: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [departmentId, setDepartmentId] = useState(initialDepartment)
  const [status, setStatus] = useState(initialStatus)
  const [, startTransition] = useTransition()

  const departmentById = useMemo(() => new Map(departments.map((d) => [d.id, d])), [departments])
  const supervisorById = useMemo(() => new Map(supervisors.map((s) => [s.id, s])), [supervisors])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return employees.filter((e) => {
      if (departmentId !== "all" && e.departmentId !== departmentId) return false
      if (status !== "all" && e.status !== status) return false
      if (q && !e.name.toLowerCase().includes(q) && !e.employeeNumber.toLowerCase().includes(q)) return false
      return true
    })
  }, [employees, query, departmentId, status])

  function handleToggle(emp: Employee) {
    startTransition(() => {
      toggleEmployeeStatusAction(emp.id, emp.status === "active" ? "inactive" : "active")
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <InputGroup className="max-w-xs">
          <InputGroupInput
            placeholder="Search by name or number..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>

        <Select value={departmentId} onValueChange={(v) => setDepartmentId(v ?? "all")}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All departments</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <EmployeeDialog departments={departments} supervisors={supervisors} />
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Employee No.</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Supervisor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((emp) => {
              const dept = departmentById.get(emp.departmentId)
              const sup = emp.supervisorId ? supervisorById.get(emp.supervisorId) : null
              return (
                <TableRow key={emp.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback className="text-xs">{initials(emp.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{emp.name}</span>
                        <span className="text-xs text-muted-foreground">{emp.designation}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">{emp.employeeNumber}</TableCell>
                  <TableCell>{dept?.name || "-"}</TableCell>
                  <TableCell>{sup?.name || <span className="text-muted-foreground">Unassigned</span>}</TableCell>
                  <TableCell>
                    <Badge variant={emp.status === "active" ? "secondary" : "outline"}>
                      {emp.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <EmployeeDialog
                        departments={departments}
                        supervisors={supervisors}
                        employee={emp}
                        trigger={
                          <Button variant="ghost" size="icon-sm">
                            <PencilIcon />
                          </Button>
                        }
                      />
                      <Button variant="ghost" size="icon-sm" onClick={() => handleToggle(emp)}>
                        {emp.status === "active" ? <PowerOffIcon /> : <PowerIcon />}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>

        {filtered.length === 0 && (
          <Empty className="py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UsersIcon />
              </EmptyMedia>
              <EmptyTitle>No employees found</EmptyTitle>
              <EmptyDescription>Try adjusting your search or filters.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </div>
  )
}
