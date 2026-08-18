"use client"

import { useActionState, useEffect, useState } from "react"
import { PlusIcon } from "lucide-react"
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { createEmployeeAction, updateEmployeeAction, type EmployeeFormResult } from "./actions"
import type { Department, Employee, Supervisor } from "@/lib/types"

const emptyState: EmployeeFormResult = {}

export function EmployeeDialog({
  departments,
  supervisors,
  employee,
  trigger,
}: {
  departments: Department[]
  supervisors: Supervisor[]
  employee?: Employee
  trigger?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const action = employee ? updateEmployeeAction.bind(null, employee.id) : createEmployeeAction
  const [state, formAction, isPending] = useActionState<EmployeeFormResult, FormData>(action, emptyState)

  useEffect(() => {
    if (state.success) {
      setOpen(false)
    }
  }, [state.success])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        render={
          trigger ? (
            <span onClick={() => setOpen(true)}>{trigger}</span>
          ) : (
            <button type="button" onClick={() => setOpen(true)}>
              <PlusIcon data-icon="inline-start" />
              Add Employee
            </button>
          )
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{employee ? "Edit Employee" : "Add Employee"}</DialogTitle>
          <DialogDescription>
            {employee ? "Update employee details, department, and supervisor." : "Enter the new employee's details."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} key={employee?.id || "new"}>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={!!state.error}>
                <FieldLabel htmlFor="employeeNumber">Employee Number</FieldLabel>
                <Input id="employeeNumber" name="employeeNumber" defaultValue={employee?.employeeNumber} required />
              </Field>
              <Field>
                <FieldLabel htmlFor="dateJoined">Date Joined</FieldLabel>
                <Input id="dateJoined" name="dateJoined" type="date" defaultValue={employee?.dateJoined} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input id="name" name="name" defaultValue={employee?.name} required />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="designation">Designation</FieldLabel>
                <Input id="designation" name="designation" defaultValue={employee?.designation} required />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" defaultValue={employee?.email} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="departmentId">Department</FieldLabel>
                <Select name="departmentId" defaultValue={employee?.departmentId}>
                  <SelectTrigger id="departmentId" className="w-full">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {departments.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="supervisorId">Supervisor</FieldLabel>
                <Select name="supervisorId" defaultValue={employee?.supervisorId || "none"}>
                  <SelectTrigger id="supervisorId" className="w-full">
                    <SelectValue placeholder="Select supervisor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="none">Unassigned</SelectItem>
                      {supervisors.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="status">Status</FieldLabel>
              <Select name="status" defaultValue={employee?.status || "active"}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <FieldError>{state.error}</FieldError>
          </FieldGroup>
          <DialogFooter className="mt-6">
            <DialogClose render={<Button type="button" variant="outline">Cancel</Button>} />
            <Button type="submit" disabled={isPending}>
              {isPending ? <Spinner data-icon="inline-start" /> : null}
              {employee ? "Save Changes" : "Add Employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
