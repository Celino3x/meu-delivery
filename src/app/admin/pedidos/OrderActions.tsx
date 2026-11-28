'use client'
import { useRouter } from 'next/navigation'
import { ChefHat, Bike, CheckCircle2, XCircle, Trash2, Link as LinkIcon } from 'lucide-react'

export default function OrderActions({ orderId, currentStatus, orderCode }: { orderId: string, currentStatus: string, orderCode: string }) {
  const router = useRouter()

  const updateStatus = async (status: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      })
      if (res.ok) router.refresh()
      else alert('Erro ao atualizar status.')
    } catch (e) {
      alert('Erro na conexão.')
    }
  }

  const deleteOrder = async () => {
    if (!confirm('Tem certeza que deseja EXCLUIR este pedido do banco de dados?')) return
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' })
      if (res.ok) router.refresh()
      else alert('Erro ao excluir pedido. Verifique se o pedido tem itens.')
    } catch (e) {
      alert('Erro na conexão.')
    }
  }

  const copyLink = () => {
    const url = `${window.location.origin}/pedido/${orderCode}`
    navigator.clipboard.writeText(url)
    alert('Link copiado! Envie para o cliente acompanhar o pedido.')
  }

  return (
    <div className="flex flex-col gap-2 justify-center w-52">
      {/* Botão de Copiar Link de Acompanhamento */}
      <button onClick={copyLink} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
        <LinkIcon size={14} /> Copiar Link de Acompanhamento
      </button>

      <div className="h-px bg-gray-200 my-1"></div>

      {currentStatus === 'NEW' && (
        <button onClick={() => updateStatus('PREPARING')} className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-yellow-600 transition-colors">
          <ChefHat size={16} /> Iniciar Preparo
        </button>
      )}
      {currentStatus === 'PREPARING' && (
        <button onClick={() => updateStatus('OUT_FOR_DELIVERY')} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-purple-600 transition-colors">
          <Bike size={16} /> Saiu p/ Entrega
        </button>
      )}
      {currentStatus === 'OUT_FOR_DELIVERY' && (
        <button onClick={() => updateStatus('DELIVERED')} className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-colors">
          <CheckCircle2 size={16} /> Finalizar Pedido
        </button>
      )}
      
      {currentStatus !== 'CANCELED' && currentStatus !== 'DELIVERED' && (
        <button onClick={() => updateStatus('CANCELED')} className="bg-orange-100 text-orange-600 px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-orange-200 transition-colors">
          <XCircle size={16} /> Cancelar Pedido
        </button>
      )}

      <button onClick={deleteOrder} className="text-red-500 text-xs font-bold flex items-center justify-center gap-1 hover:underline mt-2">
        <Trash2 size={14} /> Excluir do Banco
      </button>
    </div>
  )
}