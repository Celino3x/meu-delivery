import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

export async function GET() {
  const options = await prisma.builderOption.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(options)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  try {
    const body = await req.json()
    const option = await prisma.builderOption.create({
      data: { 
        name: body.name, 
        price: Number(body.price), 
        stepType: body.stepType 
      }
    })
    return NextResponse.json(option, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Erro" }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  const { searchParams } = new URL(req.url)
  try {
    await prisma.builderOption.delete({ where: { id: searchParams.get('id') as string } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Erro" }, { status: 500 })
  }
}