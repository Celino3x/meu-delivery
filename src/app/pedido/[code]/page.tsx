import prisma from '@/lib/prisma'
import { connection } from 'next/server'
import { CheckCircle2, ChefHat, Bike, PackageCheck, Clock } from 'lucide-react'
import Link from 'next/link'

// Mudança: params agora é uma Promise
export default async function TrackingPage({ params }: { params: Promise<{ code: string }> }) {
  await connection()
  
  // Mudança: precisamos extrair o code com await
  const { code } = await params

  const order = await prisma.order.findUnique({
    where: { code: code },
    include: { items: true }
  })

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Pedido não encontrado</h1>
          <p className="text-gray-500 mb-6">Verifique o código e tente novamente.</p>
          <Link href="/" className="bg-black text-white px-6 py-2 rounded-xl">Voltar ao site</Link>
        </div>
      </div>
    )
  }

  const statusSteps = [
    { id: 'NEW', label: 'Recebido', icon: Clock },
    { id: 'PREPARING', label: 'Em Preparo', icon: ChefHat },
    { id: 'OUT_FOR_DELIVERY', label: 'Saiu p/ Entrega', icon: Bike },
    { id: 'DELIVERED', label: 'Entregue', icon: PackageCheck },
  ]

  const currentStepIndex = statusSteps.findIndex(s => s.id === order.status)
  const isCanceled = order.status === 'CANCELED'

  return (
    <div className="min-h-screen bg-[#FAF7F2] p-4 py-12 flex flex-col items-center">
      
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-[#1C1917]/10">
        <div className="text-center mb-8">
          <p className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-1">Acompanhe seu pedido</p>
          <h1 className="font-serif text-3xl font-bold text-[#1C1917]">#{order.code}</h1>
        </div>

        {isCanceled ? (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center font-bold mb-8">
            Este pedido foi cancelado.
          </div>
        ) : (
          <div className="relative pl-6 mb-8 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
            {statusSteps.map((step, index) => {
              const Icon = step.icon
              const isCompleted = index <= currentStepIndex
              const isCurrent = index === currentStepIndex

              return (
                <div key={step.id} className="relative flex items-center gap-4">
                  <div className={`absolute -left-6 w-6 h-6 rounded-full flex items-center justify-center border-2 ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-300'}`}>
                    <Icon size={12} />
                  </div>
                  <div>
                    <p className={`font-bold ${isCurrent ? 'text-black text-lg' : isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    {isCurrent && <p className="text-xs text-green-600 font-bold mt-1">Status atual</p>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="bg-[#FAF7F2] p-4 rounded-xl text-sm border border-[#1C1917]/5">
          <p className="font-bold mb-2">Resumo do Pedido:</p>
          {order.items.map((item: any) => (
            <div key={item.id} className="flex justify-between text-gray-600 mb-1">
              <span>{item.quantity}x {item.name}</span>
            </div>
          ))}
          <div className="border-t border-[#1C1917]/10 mt-2 pt-2 flex justify-between font-bold text-black">
            <span>Total</span>
            <span>R$ {Number(order.total).toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}