import crypto from "crypto"
import { NextResponse } from "next/server"

import { prisma } from "@/lib/db"

function verifyCreemSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader) return false
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex")
  const a = Buffer.from(signatureHeader)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

type CreemWebhookPayload = {
  eventType?: string
  type?: string
  object?: {
    id?: string
    customer?: { id?: string; email?: string }
    metadata?: {
      productType?: string
      userId?: string
      email?: string
    }
  }
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text()
    const webhookSecret = process.env.CREEM_WEBHOOK_SECRET?.trim()

    if (webhookSecret) {
      const signature = req.headers.get("creem-signature")
      if (!verifyCreemSignature(rawBody, signature, webhookSecret)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 })
      }
    }

    const payload = JSON.parse(rawBody) as CreemWebhookPayload
    const eventType = payload.eventType || payload.type || ""
    const obj = payload.object
    const metadata = obj?.metadata ?? {}
    const customerEmail = obj?.customer?.email || metadata.email || ""
    const customerId = obj?.customer?.id || null

    const targetUser = metadata.userId
      ? await prisma.user.findUnique({ where: { id: metadata.userId } })
      : customerEmail
        ? await prisma.user.findUnique({
            where: { email: customerEmail.toLowerCase() },
          })
        : null

    if (
      eventType === "checkout.completed" ||
      eventType === "subscription.active" ||
      eventType === "subscription.paid"
    ) {
      if (metadata.productType === "COURSE") {
        const accessToken = crypto.randomBytes(24).toString("hex")
        if (targetUser) {
          await prisma.courseAccess.upsert({
            where: { userId: targetUser.id },
            create: {
              userId: targetUser.id,
              accessToken,
              source: "CREEM",
              creemOrderId: obj?.id ?? null,
            },
            update: {
              source: "CREEM",
              creemOrderId: obj?.id ?? null,
            },
          })
        }
      } else if (targetUser) {
        await prisma.user.update({
          where: { id: targetUser.id },
          data: {
            plan: "PRO",
            ...(customerId ? { creemCustomerId: customerId } : {}),
          },
        })
      }
    } else if (
      eventType === "subscription.canceled" ||
      eventType === "subscription.expired"
    ) {
      if (targetUser) {
        await prisma.user.update({
          where: { id: targetUser.id },
          data: { plan: "FREE" },
        })
      } else if (customerId) {
        await prisma.user.updateMany({
          where: { creemCustomerId: customerId },
          data: { plan: "FREE" },
        })
      }
    }

    return NextResponse.json({ received: true, mockMode: !webhookSecret })
  } catch (error) {
    console.error("[POST /api/webhooks/creem]", error)
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 400 },
    )
  }
}
