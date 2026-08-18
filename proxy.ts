import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { HR_SESSION_COOKIE_NAME, isValidSessionToken } from "@/lib/auth"

// Protects the HR/Admin area. Public /self-assessment and /supervisor-assessment
// routes (Phase 1) are intentionally untouched and require no authentication.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === "/hr/login") {
    return NextResponse.next()
  }

  if (pathname.startsWith("/hr")) {
    const token = request.cookies.get(HR_SESSION_COOKIE_NAME)?.value
    if (!isValidSessionToken(token)) {
      const loginUrl = new URL("/hr/login", request.url)
      loginUrl.searchParams.set("from", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/hr/:path*"],
}
