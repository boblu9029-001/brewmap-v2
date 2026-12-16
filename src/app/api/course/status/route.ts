import { NextResponse } from "next/server"

import { checkCourseAccess, getCurrentUser } from "@/lib/auth"

export const dynamic = "force-dynamic"

export async function GET() {
  const user = await getCurrentUser()
  const access = await checkCourseAccess(user)
  return NextResponse.json({
    ...access,
    userPlan: user?.plan ?? null,
    loggedIn: Boolean(user),
  })
}
