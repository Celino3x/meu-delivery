'use client'
import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'

export default function AdminCupons() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [code, setCode] = useState('')
  const [discount, setDiscount] = useState('')

  const fetchCoupons = async () => {
    const res = await fetch('/api/admin/coupons')
    const data = await res.json()
    setCoupons(data)
  }

  useEffect(() => { fetchCoupons() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code || !discount) return
    
    await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, discountPercent: Number(discount) })
    })
    setCode(''); setDiscount(''); fetchCoupons()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apagar cupom?')) return
    // Lembre-se de criar a rota DELETE em /api/admin/coupons/[id]/route.ts
    await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' })
    fetchCoupons()
  }

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">Cupons de Desconto</h1>
      
      <form onSubmit={handleAdd} className="flex gap-4 items-end mb-8 bg-white p-4 rounded-xl border">
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Código (Ex: BEMVINDO)</label>
          <input type="text" value={code} onChange={e => setCode(e.target.value.toUpperCase())} className="border p-2 rounded-lg uppercase" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Desconto (%)</label>
          <input type="number" step="0.1" value={discount} onChange={e => setDiscount(e.target.value)} className="border p-2 rounded-lg w-24" required />
        </div>
        <button type="submit" className="bg-black text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2">
          <Plus size={16} /> Criar
        </button>
      </form>

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 text-sm font-bold text-gray-600">Código</th>
              <th className="p-4 text-sm font-bold text-gray-600">Desconto</th>
              <th className="p-4 text-sm font-bold text-gray-600 w-20">Ações</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map(c => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="p-4 font-bold">{c.code}</td>
                <td className="p-4 font-bold text-green-700">{Number(c.discountPercent)}%</td>
                <td className="p-4">
                  <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}