import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const { code } = await request.json()

    if (!code) {
      return NextResponse.json({ error: 'Código não informado' }, { status: 400 })
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: 'Cupom inválido ou expirado' }, { status: 404 })
    }

    return NextResponse.json({ 
      discountPercent: Number(coupon.discountPercent),
      code: coupon.code
    })
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 })
  }
}