"use server"

import { revalidatePath } from "next/cache"
import { createEmployee, updateEmployee, listEmployees } from "@/lib/store"
import type { EntityStatus } from "@/lib/types"

export interface EmployeeFormResult {
  error?: string
  success?: boolean
}

function parseInput(formData: FormData) {
  const employeeNumber = String(formData.get("employeeNumber") || "").trim()
  const name = String(formData.get("name") || "").trim()
  const designation = String(formData.get("designation") || "").trim()
  const email = String(formData.get("email") || "").trim()
  const departmentId = String(formData.get("departmentId") || "")
  const supervisorId = String(formData.get("supervisorId") || "")
  const status = String(formData.get("status") || "active") as EntityStatus
  const dateJoined = String(formData.get("dateJoined") || "")

  if (!employeeNumber || !name || !designation || !departmentId) {
    return { error: "Employee number, name, designation, and department are required." }
  }

  return {
    data: {
      employeeNumber,
      name,
      designation,
      email,
      departmentId,
      supervisorId: supervisorId && supervisorId !== "none" ? supervisorId : null,
      status,
      dateJoined: dateJoined || new Date().toISOString().slice(0, 10),
    },
  }
}

export async function createEmployeeAction(_prev: EmployeeFormResult, formData: FormData): Promise<EmployeeFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  const duplicate = listEmployees().some((e) => e.employeeNumber.toLowerCase() === parsed.data!.employeeNumber.toLowerCase())
  if (duplicate) {
    return { error: "An employee with this employee number already exists." }
  }

  createEmployee(parsed.data!)
  revalidatePath("/hr/employees")
  revalidatePath("/hr")
  return { success: true }
}

export async function updateEmployeeAction(
  employeeId: string,
  _prev: EmployeeFormResult,
  formData: FormData,
): Promise<EmployeeFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  const duplicate = listEmployees().some(
    (e) => e.id !== employeeId && e.employeeNumber.toLowerCase() === parsed.data!.employeeNumber.toLowerCase(),
  )
  if (duplicate) {
    return { error: "An employee with this employee number already exists." }
  }

  const updated = updateEmployee(employeeId, parsed.data!)
  if (!updated) return { error: "Employee not found." }

  revalidatePath("/hr/employees")
  revalidatePath("/hr")
  return { success: true }
}

export async function toggleEmployeeStatusAction(employeeId: string, nextStatus: EntityStatus) {
  updateEmployee(employeeId, { status: nextStatus })
  revalidatePath("/hr/employees")
  revalidatePath("/hr")
}
