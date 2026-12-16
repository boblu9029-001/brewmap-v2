import crypto from "crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser, setCourseAccessCookie } from "@/lib/auth"
import { prisma } from "@/lib/db"

const checkoutSchema = z.object({
  productType: z.enum(["PRO_MONTHLY", "PRO_YEARLY", "COURSE"]),
})

function resolveCreemProductId(
  productType: "PRO_MONTHLY" | "PRO_YEARLY" | "COURSE",
): string {
  switch (productType) {
    case "PRO_MONTHLY":
      return process.env.CREEM_PRODUCT_PRO_MONTHLY || ""
    case "PRO_YEARLY":
      return process.env.CREEM_PRODUCT_PRO_YEARLY || ""
    case "COURSE":
      return process.env.CREEM_PRODUCT_COURSE || ""
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "商品類型無效" }, { status: 400 })
    }

    const { productType } = parsed.data
    const user = await getCurrentUser()

    if ((productType === "PRO_MONTHLY" || productType === "PRO_YEARLY") && !user) {
      return NextResponse.json(
        { error: "升級 Pro 會員前請先登入或註冊帳號", requireAuth: true },
        { status: 401 },
      )
    }

    const apiKey = process.env.CREEM_API_KEY?.trim()
    const productId = resolveCreemProductId(productType)
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    // Live Creem Checkout mode when API key + product ID are configured
    if (apiKey && productId) {
      const successUrl =
        productType === "COURSE"
          ? `${appUrl}/course?checkout=success`
          : `${appUrl}/pricing?checkout=success`

      const creemRes = await fetch("https://api.creem.io/v1/checkouts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          product_id: productId,
          success_url: successUrl,
          metadata: {
            productType,
            userId: user?.id ?? "",
            email: user?.email ?? "",
          },
        }),
      })

      if (!creemRes.ok) {
        const text = await creemRes.text()
        console.error("[Creem Checkout Error]", creemRes.status, text)
        return NextResponse.json(
          { error: "建立 Creem 結帳頁失敗，請稍後再試" },
          { status: 502 },
        )
      }

      const data = (await creemRes.json()) as {
        checkout_url?: string
        id?: string
      }

      return NextResponse.json({
        mock: false,
        checkoutUrl: data.checkout_url,
        checkoutId: data.id,
      })
    }

    // Mock Test Mode when CREEM_API_KEY is not configured
    const mockOrderId = `mock_creem_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`

    if (productType === "COURSE") {
      const accessToken = crypto.randomBytes(24).toString("hex")
      if (user) {
        await prisma.courseAccess.upsert({
          where: { userId: user.id },
          create: {
            userId: user.id,
            accessToken,
            source: "CREEM",
            creemOrderId: mockOrderId,
          },
          update: {
            accessToken,
            source: "CREEM",
            creemOrderId: mockOrderId,
          },
        })
      } else {
        await prisma.courseAccess.create({
          data: {
            accessToken,
            source: "CREEM",
            creemOrderId: mockOrderId,
          },
        })
      }
      await setCourseAccessCookie(accessToken, "CREEM")

      return NextResponse.json({
        mock: true,
        orderId: mockOrderId,
        redirectUrl: "/course?checkout=mock_success",
        message: "目前為 Creem Mock 測試模式：已模擬完成刷卡並解鎖個人手沖課！",
      })
    }

    // PRO_MONTHLY or PRO_YEARLY in Mock Mode
    if (user) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          plan: "PRO",
          creemCustomerId: `mock_cust_${user.id.slice(0, 8)}`,
        },
      })
    }

    return NextResponse.json({
      mock: true,
      orderId: mockOrderId,
      redirectUrl: "/pricing?checkout=mock_success",
      message: "目前為 Creem Mock 測試模式：已模擬升級為 BrewMap Pro 會員！",
    })
  } catch (error) {
    console.error("[POST /api/checkout/creem]", error)
    return NextResponse.json({ error: "結帳處理發生錯誤" }, { status: 500 })
  }
}
