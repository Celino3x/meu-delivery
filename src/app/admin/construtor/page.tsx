'use client'
import { useState, useEffect } from 'react'
import { Plus, Trash2, Loader2 } from 'lucide-react'

const STEPS = [
  { id: 'FORMATO', label: '1. Formato da Massa' },
  { id: 'MOLHO', label: '2. Molho' },
  { id: 'BASE', label: '3. Base (Azeite/Manteiga)' },
  { id: 'EXTRAS', label: '4. Extras' },
  { id: 'FINALIZACAO', label: '5. Toque Final' },
]

export default function ConstrutorAdmin() {
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', price: 0, stepType: 'FORMATO' })

  const fetchOptions = async () => {
    const res = await fetch('/api/admin/builder')
    setOptions(await res.json())
  }

  useEffect(() => { fetchOptions() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/admin/builder', {
      method: 'POST',
      body: JSON.stringify(form)
    })
    setForm({ ...form, name: '', price: 0 })
    setLoading(false)
    fetchOptions()
  }

  const handleDelete = async (id: string) => {
    if (confirm('Excluir esta opção?')) {
      await fetch(`/api/admin/builder?id=${id}`, { method: 'DELETE' })
      fetchOptions()
    }
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Construtor de Massas</h1>
        <p className="text-sm text-[#5A5A66] mt-1">Cadastre as opções do "Monte sua Massa".</p>
      </header>

      <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm mb-8">
        <form onSubmit={handleAdd} className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs font-bold text-[#5A5A66] mb-1 block">Nome</label>
            <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-[#EFEFF3]" placeholder="Ex: Espaguete" />
          </div>
          <div className="w-32">
            <label className="text-xs font-bold text-[#5A5A66] mb-1 block">Preço Extra</label>
            <input type="number" step="0.01" value={form.price} onChange={e => setForm({...form, price: Number(e.target.value)})} className="w-full px-4 py-2.5 rounded-xl border border-[#EFEFF3]" />
          </div>
          <div className="w-48">
            <label className="text-xs font-bold text-[#5A5A66] mb-1 block">Etapa</label>
            <select value={form.stepType} onChange={e => setForm({...form, stepType: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-[#EFEFF3] bg-white">
              {STEPS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="bg-[#FF5A1F] text-white px-6 py-2.5 rounded-xl font-bold h-[42px] flex items-center">
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />} Adicionar
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {STEPS.map(step => (
          <div key={step.id} className="bg-[#F6F6F8] p-5 rounded-2xl border border-[#EFEFF3]">
            <h3 className="font-bold text-sm mb-4 text-[#0F0F12]">{step.label}</h3>
            <div className="space-y-2">
              {options.filter(o => o.stepType === step.id).map(opt => (
                <div key={opt.id} className="flex justify-between items-center bg-white p-3 rounded-xl shadow-sm border border-[#EFEFF3]">
                  <span className="text-sm font-medium">{opt.name} {Number(opt.price) > 0 && <span className="text-[#FF5A1F] text-xs">(+R$ {Number(opt.price).toFixed(2)})</span>}</span>
                  <button onClick={() => handleDelete(opt.id)} className="text-[#9A9AA8] hover:text-red-500"><Trash2 size={16} /></button>
                </div>
              ))}
              {options.filter(o => o.stepType === step.id).length === 0 && <p className="text-xs text-[#9A9AA8]">Nenhuma opção cadastrada.</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}