import prisma from '../../lib/prisma'
import { Package, DollarSign, CheckCircle2, Clock, Truck } from 'lucide-react'
import { connection } from 'next/server'
import Link from 'next/link'

export default async function AdminDashboard() {
  await connection()

  // 1. Buscar dados reais para o Dashboard
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Pedidos de hoje (ignorando os cancelados)
  const ordersToday = await prisma.order.findMany({
    where: { 
      createdAt: { gte: today },
      status: { not: 'CANCELED' }
    }
  })

  const totalRevenue = ordersToday.reduce((acc, order) => acc + Number(order.total), 0)
  const avgTicket = ordersToday.length > 0 ? totalRevenue / ordersToday.length : 0
  
  const newOrdersCount = await prisma.order.count({ where: { status: 'NEW' } })

  // Últimos 5 pedidos
  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { items: true }
  })

  // Função para colorir o status na listagem
  const getStatusBadge = (status: string) => {
    const styles: any = {
      NEW: 'bg-blue-100 text-blue-700',
      PREPARING: 'bg-yellow-100 text-yellow-700',
      OUT_FOR_DELIVERY: 'bg-purple-100 text-purple-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELED: 'bg-red-100 text-red-700',
    }
    const labels: any = {
      NEW: 'Novo',
      PREPARING: 'Preparando',
      OUT_FOR_DELIVERY: 'Em Entrega',
      DELIVERED: 'Entregue',
      CANCELED: 'Cancelado',
    }
    return <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${styles[status] || 'bg-gray-100'}`}>{labels[status] || status}</span>
  }

  return (
    <div className="max-w-6xl">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Visão Geral</h1>
        <Link href="/admin/pedidos" className="bg-[#0F0F12] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-800 transition-colors">
          Gerenciar Pedidos
        </Link>
      </header>

      {/* Cards de Métricas Reais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="Pedidos Hoje" value={ordersToday.length.toString()} icon={<Package />} />
        <StatCard title="Faturamento" value={`R$ ${totalRevenue.toFixed(2)}`} icon={<DollarSign />} />
        <StatCard title="Ticket Médio" value={`R$ ${avgTicket.toFixed(2)}`} icon={<DollarSign />} />
        <StatCard title="Novos" value={newOrdersCount.toString()} icon={<CheckCircle2 />} color="#3B82F6" />
      </div>

      {/* Lista de Pedidos Recentes */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#EFEFF3] overflow-hidden">
        <div className="p-6 border-b border-[#EFEFF3] flex justify-between items-center">
          <h2 className="text-lg font-extrabold tracking-tight">Pedidos Recentes</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FAFAFB] border-b border-[#EFEFF3]">
              <tr className="text-xs text-[#5A5A66] font-bold uppercase tracking-wider">
                <th className="p-4">Cliente</th>
                <th className="p-4">Data/Hora</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-[#EFEFF3] last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <p className="font-bold text-sm text-[#0F0F12]">{order.customerName}</p>
                    <p className="text-xs text-[#9A9AA8]">{order.customerPhone}</p>
                  </td>
                  <td className="p-4 text-sm text-[#5A5A66]">
                    {new Date(order.createdAt).toLocaleDateString('pt-BR')} às {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="p-4">{getStatusBadge(order.status)}</td>
                  <td className="p-4 font-bold text-sm text-[#0F0F12]">R$ {Number(order.total).toFixed(2)}</td>
                  <td className="p-4 text-right">
                    <Link href="/admin/pedidos" className="text-xs font-bold text-blue-600 hover:underline">
                      Ver Detalhes
                    </Link>
                  </td>
                </tr>
              ))}
              
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#9A9AA8] text-sm">
                    Nenhum pedido recente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, color = "#0F0F12" }: any) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#EFEFF3] flex flex-col gap-2">
      <div className="flex items-center justify-between text-[#9A9AA8]">
        <div className="text-xs font-bold uppercase tracking-wider">{title}</div>
        <div className="opacity-50">{icon}</div>
      </div>
      <div className="text-2xl font-extrabold tracking-tight" style={{ color }}>{value}</div>
    </div>
  )
}