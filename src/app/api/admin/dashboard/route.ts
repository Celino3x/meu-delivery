import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Pedidos de hoje
  const ordersToday = await prisma.order.findMany({
    where: { createdAt: { gte: today }, status: { not: 'CANCELED' } }
  })

  const totalRevenue = ordersToday.reduce((acc, order) => acc + Number(order.total), 0)
  const avgTicket = ordersToday.length > 0 ? totalRevenue / ordersToday.length : 0

  // Contagem de pedidos novos
  const newOrders = await prisma.order.count({ where: { status: 'NEW' } })

  // Últimos 5 pedidos
  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { items: true }
  })

  return NextResponse.json({
    ordersCount: ordersToday.length,
    revenue: totalRevenue,
    avgTicket,
    newOrdersCount: newOrders,
    recentOrders
  })
}