import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(coupons)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { code, discountPercent } = await request.json()
  
  try {
    const coupon = await prisma.coupon.create({
      data: { 
        code: code.toUpperCase(), 
        discountPercent: Number(discountPercent) 
      }
    })
    return NextResponse.json(coupon)
  } catch (error) {
    return NextResponse.json({ error: 'Cupom já existe ou dados inválidos' }, { status: 400 })
  }
}