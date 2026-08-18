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
import { createSupervisorAction, updateSupervisorAction, type SupervisorFormResult } from "./actions"
import type { Department, Supervisor } from "@/lib/types"

const emptyState: SupervisorFormResult = {}

export function SupervisorDialog({
  departments,
  supervisor,
  trigger,
}: {
  departments: Department[]
  supervisor?: Supervisor
  trigger?: React.ReactElement
}) {
  const [open, setOpen] = useState(false)
  const action = supervisor ? updateSupervisorAction.bind(null, supervisor.id) : createSupervisorAction
  const [state, formAction, isPending] = useActionState<SupervisorFormResult, FormData>(action, emptyState)

  useEffect(() => {
    if (state.success) {
      setOpen(false)
    }
  }, [state.success])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button>
              <PlusIcon data-icon="inline-start" />
              Add Supervisor
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{supervisor ? "Edit Supervisor" : "Add Supervisor"}</DialogTitle>
          <DialogDescription>
            {supervisor ? "Update supervisor details." : "Add a new supervisor who can review staff performance."}
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} key={supervisor?.id || "new"}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input id="name" name="name" defaultValue={supervisor?.name} required />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="designation">Designation</FieldLabel>
                <Input id="designation" name="designation" defaultValue={supervisor?.designation} required />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" defaultValue={supervisor?.email} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="departmentId">Department</FieldLabel>
                <Select name="departmentId" defaultValue={supervisor?.departmentId} required>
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
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <Select name="status" defaultValue={supervisor?.status || "active"}>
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
            </div>
            <FieldError>{state.error}</FieldError>
          </FieldGroup>
          <DialogFooter className="mt-6">
            <DialogClose render={<Button type="button" variant="outline">Cancel</Button>} />
            <Button type="submit" disabled={isPending}>
              {isPending ? <Spinner data-icon="inline-start" /> : null}
              {supervisor ? "Save Changes" : "Add Supervisor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
