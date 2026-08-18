import "server-only"
import { cookies } from "next/headers"
import crypto from "node:crypto"

// Lightweight HR/Admin session handling for Phase 2.
//
// This intentionally does not pull in a full auth provider yet since Phase 2
// is being built against mock data. The session cookie is a signed, expiring
// token so it can't be trivially forged, but it should be swapped for
// Better Auth once Phase 1's real database is wired up.

const SESSION_COOKIE = "gbos_hr_session"
const SESSION_SECRET = process.env.HR_SESSION_SECRET || "gbos-phase2-mock-secret"
const SESSION_TTL_MS = 1000 * 60 * 60 * 8 // 8 hours

const DEMO_CREDENTIALS = {
  username: "admin",
  password: "gbos2024",
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex")
}

export function verifyCredentials(username: string, password: string) {
  return username === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password
}

export async function createSession(username: string) {
  const exp = Date.now() + SESSION_TTL_MS
  const payload = `${username}.${exp}`
  const token = `${payload}.${sign(payload)}`
  const store = await cookies()
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(exp),
  })
}

export async function destroySession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

export function isValidSessionToken(token: string | undefined | null): boolean {
  if (!token) return false
  const parts = token.split(".")
  if (parts.length !== 3) return false
  const [username, expStr, signature] = parts
  const payload = `${username}.${expStr}`
  if (sign(payload) !== signature) return false
  const exp = Number(expStr)
  if (Number.isNaN(exp) || exp < Date.now()) return false
  return true
}

export async function getSession() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!isValidSessionToken(token)) return null
  const username = token!.split(".")[0]
  return { username }
}

export const HR_SESSION_COOKIE_NAME = SESSION_COOKIE
