import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { imageUrl, title, subtitle, link } = await request.json()
  
  const banner = await prisma.banner.create({
    data: { imageUrl, title, subtitle, link }
  })
  return NextResponse.json(banner)
}