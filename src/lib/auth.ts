import bcrypt from "bcryptjs"
import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"

import { prisma } from "@/lib/db"

export const AUTH_COOKIE_NAME = "brewmap_session"
export const COURSE_COOKIE_NAME = "brewmap_course_access"

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "brewmap-v2-fallback-dev-secret-please-set-in-env-32chars"
  return new TextEncoder().encode(secret)
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function signSessionToken(payload: {
  userId: string
  email: string
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getJwtSecret())
}

export async function verifySessionToken(
  token: string,
): Promise<{ userId: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret())
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string"
    ) {
      return { userId: payload.userId, email: payload.email }
    }
    return null
  } catch {
    return null
  }
}

export async function setSessionCookie(user: {
  id: string
  email: string
}): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    email: user.email,
  })
  const cookieStore = await cookies()
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

export async function signCourseAccessToken(payload: {
  accessToken: string
  source: string
}): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(getJwtSecret())
}

export async function verifyCourseAccessToken(
  token: string,
): Promise<{ accessToken: string; source: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret())
    if (
      typeof payload.accessToken === "string" &&
      typeof payload.source === "string"
    ) {
      return {
        accessToken: payload.accessToken,
        source: payload.source,
      }
    }
    return null
  } catch {
    return null
  }
}

export async function setCourseAccessCookie(
  accessToken: string,
  source: string,
): Promise<void> {
  const jwt = await signCourseAccessToken({ accessToken, source })
  const cookieStore = await cookies()
  cookieStore.set(COURSE_COOKIE_NAME, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  })
}

export type SessionUser = {
  id: string
  email: string
  plan: "FREE" | "PRO"
  barName: string | null
  showOnLeaderboard: boolean
  createdAt: Date
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value
    if (!raw) return null
    const verified = await verifySessionToken(raw)
    if (!verified) return null
    const user = await prisma.user.findUnique({
      where: { id: verified.userId },
      select: {
        id: true,
        email: true,
        plan: true,
        barName: true,
        showOnLeaderboard: true,
        createdAt: true,
      },
    })
    if (!user) return null
    return {
      ...user,
      plan: user.plan === "PRO" ? "PRO" : "FREE",
    }
  } catch {
    return null
  }
}

export async function checkCourseAccess(user?: SessionUser | null): Promise<{
  unlocked: boolean
  source: "PRO" | "CREEM" | "UNLOCK_CODE" | null
}> {
  const activeUser = user !== undefined ? user : await getCurrentUser()

  if (activeUser?.plan === "PRO") {
    return { unlocked: true, source: "PRO" }
  }

  if (activeUser) {
    const dbAccess = await prisma.courseAccess.findUnique({
      where: { userId: activeUser.id },
    })
    if (dbAccess) {
      const source =
        dbAccess.source === "PRO" ||
        dbAccess.source === "CREEM" ||
        dbAccess.source === "UNLOCK_CODE"
          ? dbAccess.source
          : "UNLOCK_CODE"
      return { unlocked: true, source }
    }
  }

  try {
    const cookieStore = await cookies()
    const rawCourseCookie = cookieStore.get(COURSE_COOKIE_NAME)?.value
    if (rawCourseCookie) {
      const verified = await verifyCourseAccessToken(rawCourseCookie)
      if (verified) {
        const dbRecord = await prisma.courseAccess.findUnique({
          where: { accessToken: verified.accessToken },
        })
        if (dbRecord) {
          // If user is now logged in and access record isn't bound yet, link it
          if (activeUser && !dbRecord.userId) {
            await prisma.courseAccess
              .update({
                where: { id: dbRecord.id },
                data: { userId: activeUser.id },
              })
              .catch(() => {})
          }
          const source =
            dbRecord.source === "PRO" ||
            dbRecord.source === "CREEM" ||
            dbRecord.source === "UNLOCK_CODE"
              ? dbRecord.source
              : "UNLOCK_CODE"
          return { unlocked: true, source }
        }
      }
    }
  } catch {
    // ignore cookie errors
  }

  return { unlocked: false, source: null }
}

export function getAdminSecret(): string {
  return process.env.ADMIN_SECRET || "lab0-admin-secret"
}
