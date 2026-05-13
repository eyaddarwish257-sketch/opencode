import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function middleware(request: NextRequest) {
  const { user, response } = await updateSession(request)
  const { pathname } = request.nextUrl

  const publicPaths = ["/login", "/signup", "/auth/callback", "/widget", "/api/health", "/api/widget", "/api/webhooks"]
  const isPublic = publicPaths.some((p) => pathname.startsWith(p))

  if (!user && !isPublic && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  if (user && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images|api/public|widget.js|api/health).*)"],
}
