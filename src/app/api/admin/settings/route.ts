import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    const body = await req.json()
    const freeShippingThreshold = Number(body.freeShippingThreshold) || 80

    const settings = await prisma.storeSettings.upsert({
      where: { id: "singleton" },
      update: {
        storeName: body.storeName,
        slogan: body.slogan,
        primaryColor: body.primaryColor,
        logoUrl: body.logoUrl,
        whatsappNumber: body.whatsappNumber,
        freeShippingThreshold: freeShippingThreshold,
        storeAddress: body.storeAddress, // <--- NOVO
        storeCity: body.storeCity,       // <--- NOVO
        isOpen: body.isOpen ?? true,
        statusMessage: body.statusMessage || '',
      },
      create: {
        id: "singleton",
        storeName: body.storeName,
        slogan: body.slogan,
        primaryColor: body.primaryColor,
        logoUrl: body.logoUrl,
        whatsappNumber: body.whatsappNumber,
        freeShippingThreshold: freeShippingThreshold,
        storeAddress: body.storeAddress, // <--- NOVO
        storeCity: body.storeCity,       // <--- NOVO
        isOpen: body.isOpen ?? true,
        statusMessage: body.statusMessage || '',
      },
    })

    return NextResponse.json(settings)
  } catch (error) {
    console.error("Erro ao salvar configurações:", error)
    return NextResponse.json({ error: "Erro ao salvar configurações" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const settings = await prisma.storeSettings.findUnique({
      where: { id: "singleton" }
    })
    return NextResponse.json(settings)
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar configurações" }, { status: 500 })
  }
}