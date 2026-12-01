import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } })
  return NextResponse.json(banners)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const body = await req.json()
  
  const banner = await prisma.banner.create({
    data: {
      imageUrl: body.imageUrl,
      title: body.title,
      subtitle: body.subtitle,
      offerLink: body.offerLink || null, // <--- Mudou aqui
      instagram: body.instagram || null, // <--- Mudou aqui
      facebook: body.facebook || null,   // <--- Mudou aqui
    }
  })
  
  return NextResponse.json(banner)
}