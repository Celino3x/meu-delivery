import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })

  try {
    const body = await req.json()
    
    // Converte para número caso venha como string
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
        isOpen: body.isOpen ?? true,            // <--- SALVANDO O STATUS AQUI
        statusMessage: body.statusMessage || '', // <--- SALVANDO A MENSAGEM AQUI
      },
      create: {
        id: "singleton",
        storeName: body.storeName,
        slogan: body.slogan,
        primaryColor: body.primaryColor,
        logoUrl: body.logoUrl,
        whatsappNumber: body.whatsappNumber,
        freeShippingThreshold: freeShippingThreshold,
        isOpen: body.isOpen ?? true,            // <--- SALVANDO O STATUS AQUI
        statusMessage: body.statusMessage || '', // <--- SALVANDO A MENSAGEM AQUI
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