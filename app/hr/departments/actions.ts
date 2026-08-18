"use server"

import { revalidatePath } from "next/cache"
import { createDepartment, updateDepartment, listDepartments } from "@/lib/store"
import type { EntityStatus } from "@/lib/types"

export interface DepartmentFormResult {
  error?: string
  success?: boolean
}

function parseInput(formData: FormData) {
  const name = String(formData.get("name") || "").trim()
  const code = String(formData.get("code") || "").trim().toUpperCase()
  const description = String(formData.get("description") || "").trim()
  const status = String(formData.get("status") || "active") as EntityStatus

  if (!name || !code) {
    return { error: "Department name and code are required." }
  }

  return { data: { name, code, description, status } }
}

export async function createDepartmentAction(
  _prev: DepartmentFormResult,
  formData: FormData,
): Promise<DepartmentFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  const duplicate = listDepartments().some((d) => d.code.toLowerCase() === parsed.data!.code.toLowerCase())
  if (duplicate) return { error: "A department with this code already exists." }

  createDepartment(parsed.data!)
  revalidatePath("/hr/departments")
  revalidatePath("/hr")
  return { success: true }
}

export async function updateDepartmentAction(
  departmentId: string,
  _prev: DepartmentFormResult,
  formData: FormData,
): Promise<DepartmentFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  const duplicate = listDepartments().some(
    (d) => d.id !== departmentId && d.code.toLowerCase() === parsed.data!.code.toLowerCase(),
  )
  if (duplicate) return { error: "A department with this code already exists." }

  const updated = updateDepartment(departmentId, parsed.data!)
  if (!updated) return { error: "Department not found." }

  revalidatePath("/hr/departments")
  revalidatePath("/hr")
  return { success: true }
}

export async function toggleDepartmentStatusAction(departmentId: string, nextStatus: EntityStatus) {
  updateDepartment(departmentId, { status: nextStatus })
  revalidatePath("/hr/departments")
  revalidatePath("/hr")
}
