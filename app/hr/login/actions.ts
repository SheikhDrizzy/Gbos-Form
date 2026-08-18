"use server"

import { redirect } from "next/navigation"
import { createSession, verifyCredentials } from "@/lib/auth"

export interface LoginResult {
  error?: string
}

export async function loginAction(_prev: LoginResult, formData: FormData): Promise<LoginResult> {
  const username = String(formData.get("username") || "").trim()
  const password = String(formData.get("password") || "")
  const from = String(formData.get("from") || "/hr")

  if (!username || !password) {
    return { error: "Enter both username and password." }
  }

  if (!verifyCredentials(username, password)) {
    return { error: "Invalid username or password." }
  }

  await createSession(username)
  redirect(from.startsWith("/hr") ? from : "/hr")
}
