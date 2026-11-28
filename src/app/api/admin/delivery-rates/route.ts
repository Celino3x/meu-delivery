import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth' // Ajuste se seu auth estiver em outro caminho

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const rates = await prisma.deliveryRate.findMany({ orderBy: { minKm: 'asc' } })
  return NextResponse.json(rates)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { minKm, maxKm, fee } = await request.json()
  const rate = await prisma.deliveryRate.create({
    data: { minKm, maxKm, fee }
  })
  return NextResponse.json(rate)
}