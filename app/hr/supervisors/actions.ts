"use server"

import { revalidatePath } from "next/cache"
import { createSupervisor, updateSupervisor } from "@/lib/store"
import type { EntityStatus } from "@/lib/types"

export interface SupervisorFormResult {
  error?: string
  success?: boolean
}

function parseInput(formData: FormData) {
  const name = String(formData.get("name") || "").trim()
  const designation = String(formData.get("designation") || "").trim()
  const email = String(formData.get("email") || "").trim()
  const departmentId = String(formData.get("departmentId") || "")
  const status = String(formData.get("status") || "active") as EntityStatus

  if (!name || !designation || !departmentId) {
    return { error: "Name, designation, and department are required." }
  }

  return { data: { name, designation, email, departmentId, status } }
}

export async function createSupervisorAction(
  _prev: SupervisorFormResult,
  formData: FormData,
): Promise<SupervisorFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  createSupervisor(parsed.data!)
  revalidatePath("/hr/supervisors")
  revalidatePath("/hr/employees")
  revalidatePath("/hr")
  return { success: true }
}

export async function updateSupervisorAction(
  supervisorId: string,
  _prev: SupervisorFormResult,
  formData: FormData,
): Promise<SupervisorFormResult> {
  const parsed = parseInput(formData)
  if (parsed.error) return { error: parsed.error }

  const updated = updateSupervisor(supervisorId, parsed.data!)
  if (!updated) return { error: "Supervisor not found." }

  revalidatePath("/hr/supervisors")
  revalidatePath("/hr/employees")
  revalidatePath("/hr")
  return { success: true }
}

export async function toggleSupervisorStatusAction(supervisorId: string, nextStatus: EntityStatus) {
  updateSupervisor(supervisorId, { status: nextStatus })
  revalidatePath("/hr/supervisors")
  revalidatePath("/hr/employees")
  revalidatePath("/hr")
}
