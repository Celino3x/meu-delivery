import prisma from '../../../lib/prisma'
import { connection } from 'next/server'
import OrderActions from './OrderActions'
import { MessageCircle } from 'lucide-react'

export default async function AdminPedidos() {
  await connection()

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { items: true }
  })

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold mb-6">Gerenciamento de Pedidos</h1>
      
      <div className="grid gap-4">
        {orders.map(order => {
          const cleanPhone = order.customerPhone.replace(/\D/g, '')
          const whatsappUrl = `https://wa.me/55${cleanPhone}?text=Olá ${order.customerName}, seu pedido #${order.code} foi atualizado!`

          return (
            <div key={order.id} className="bg-white p-5 rounded-xl border border-[#EFEFF3] shadow-sm flex flex-col md:flex-row gap-6">
              
              {/* Informações do Cliente */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-[#0F0F12] text-white px-3 py-1 rounded-lg text-sm font-extrabold tracking-wider">
                    #{order.code}
                  </span>
                  <strong className="text-lg">{order.customerName}</strong>
                </div>
                
                <p className="text-sm text-gray-500">{order.customerPhone} • {order.paymentMethod}</p>
                {order.addressStreet && (
                  <p className="text-sm text-gray-500 mt-1">{order.addressStreet}, {order.addressNumber} {order.addressDistrict}</p>
                )}
                {order.addressLat && order.addressLng && (
                  <a href={`https://maps.google.com/?q=${order.addressLat},${order.addressLng}`} target="_blank" className="text-xs text-blue-600 font-bold hover:underline mt-1 block">
                    📍 Abrir rota no Google Maps
                  </a>
                )}
                
                <a 
                  href={whatsappUrl} 
                  target="_blank" 
                  className="inline-flex items-center gap-2 mt-4 text-[#25D366] font-bold text-sm hover:underline"
                >
                  <MessageCircle size={16} />
                  Falar com o cliente
                </a>
              </div>

              {/* Itens do Pedido */}
              <div className="flex-1 bg-gray-50 p-3 rounded-lg text-sm">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between mb-1">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-medium">R$ {(Number(item.unitPrice) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span>R$ {Number(order.total).toFixed(2)}</span>
                </div>
              </div>

              {/* Passando o orderCode para o componente */}
              <OrderActions orderId={order.id} currentStatus={order.status} orderCode={order.code} />
            </div>
          )
        })}
        {orders.length === 0 && <p className="text-center text-gray-500 py-10">Nenhum pedido encontrado.</p>}
      </div>
    </div>
  )
}