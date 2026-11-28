import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { isOpen, statusMessage } = await request.json()
  
  const settings = await prisma.storeSettings.update({
    where: { id: 'singleton' },
    data: { isOpen, statusMessage }
  })

  return NextResponse.json(settings)
}