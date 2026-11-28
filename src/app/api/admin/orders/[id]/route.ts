import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Mudança: params agora é uma Promise
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const { id } = await params // Mudança: await no params
    const { status } = await request.json()
    
    const order = await prisma.order.update({
      where: { id },
      data: { status }
    })
    return NextResponse.json(order)
  } catch (error) {
    console.error("Erro ao atualizar:", error)
    return NextResponse.json({ error: 'Erro ao atualizar' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  try {
    const { id } = await params // Mudança: await no params
    
    // Deleta os itens primeiro (garantia para não dar erro de Foreign Key)
    await prisma.orderItem.deleteMany({ where: { orderId: id } })
    
    // Depois deleta o pedido
    await prisma.order.delete({ where: { id } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Erro ao excluir pedido:", error)
    return NextResponse.json({ error: 'Erro ao excluir pedido.' }, { status: 500 })
  }
}