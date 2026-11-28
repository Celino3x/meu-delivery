'use client'
import { useState, useEffect } from 'react'
import { Plus, Trash2, Save } from 'lucide-react'

export default function AdminEntregas() {
  const [rates, setRates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newMin, setNewMin] = useState('')
  const [newMax, setNewMax] = useState('')
  const [newFee, setNewFee] = useState('')

  const fetchRates = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/delivery-rates')
    const data = await res.json()
    setRates(data)
    setLoading(false)
  }

  useEffect(() => { fetchRates() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMin || !newMax || !newFee) return
    
    await fetch('/api/admin/delivery-rates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ minKm: Number(newMin), maxKm: Number(newMax), fee: Number(newFee) })
    })
    
    setNewMin(''); setNewMax(''); setNewFee('')
    fetchRates()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apagar esta taxa?')) return
    await fetch(`/api/admin/delivery-rates/${id}`, { method: 'DELETE' })
    fetchRates()
  }

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Taxas de Entrega</h1>
      
      <form onSubmit={handleAdd} className="flex gap-4 items-end mb-8 bg-white p-4 rounded-xl border border-gray-200">
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Km Mínimo</label>
          <input type="number" step="0.1" value={newMin} onChange={e => setNewMin(e.target.value)} className="border p-2 rounded-lg w-24" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Km Máximo</label>
          <input type="number" step="0.1" value={newMax} onChange={e => setNewMax(e.target.value)} className="border p-2 rounded-lg w-24" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Valor (R$)</label>
          <input type="number" step="0.01" value={newFee} onChange={e => setNewFee(e.target.value)} className="border p-2 rounded-lg w-24" required />
        </div>
        <button type="submit" className="bg-black text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2">
          <Plus size={16} /> Adicionar
        </button>
      </form>

      {loading ? <p>Carregando...</p> : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 text-sm font-bold text-gray-600">Faixa (km)</th>
                <th className="p-4 text-sm font-bold text-gray-600">Taxa</th>
                <th className="p-4 text-sm font-bold text-gray-600 w-20">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rates.map(r => (
                <tr key={r.id} className="border-b border-gray-100 last:border-0">
                  <td className="p-4">{r.minKm} km até {r.maxKm} km</td>
                  <td className="p-4 font-bold text-green-700">R$ {Number(r.fee).toFixed(2)}</td>
                  <td className="p-4">
                    <button onClick={() => handleDelete(r.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {rates.length === 0 && (
                <tr><td colSpan={3} className="p-4 text-center text-gray-500">Nenhuma taxa cadastrada.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}