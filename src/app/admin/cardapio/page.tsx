'use client'
import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit } from 'lucide-react'

export default function AdminCardapio() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  
  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [available, setAvailable] = useState(true)

  const loadData = async () => {
    const [resProd, resCat] = await Promise.all([
      fetch('/api/admin/products').then(r => r.json()),
      fetch('/api/admin/categories').then(r => r.json())
    ])
    setProducts(resProd)
    setCategories(resCat)
  }

  useEffect(() => { loadData() }, [])

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setDescription('')
    setPrice('')
    setCategoryId('')
    setImageUrl('')
    setAvailable(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { name, description, price: Number(price), categoryId, imageUrl, active: true, available }
    
    if (editingId) {
      await fetch(`/api/admin/products/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    } else {
      await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
    }

    resetForm()
    loadData()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir produto?')) return
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
    if (res.ok) {
      loadData()
    } else {
      const err = await res.json()
      alert(err.error || 'Erro ao excluir.')
    }
  }

  const handleEdit = (prod: any) => {
    setEditingId(prod.id)
    setName(prod.name)
    setDescription(prod.description || '')
    setPrice(String(prod.price))
    setCategoryId(prod.categoryId)
    setImageUrl(prod.imageUrl || '')
    setAvailable(prod.available)
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold mb-6">Gerenciar Cardápio</h1>

      {/* Formulário */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-xl border border-[#EFEFF3] mb-8 shadow-sm">
        <h2 className="font-bold text-lg mb-4">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <input type="text" placeholder="Nome" value={name} onChange={e => setName(e.target.value)} className="border p-2 rounded-lg" required />
          <input type="number" placeholder="Preço" value={price} onChange={e => setPrice(e.target.value)} className="border p-2 rounded-lg" required />
          <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="border p-2 rounded-lg" required>
            <option value="">Selecione a Categoria</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="text" placeholder="URL da Imagem" value={imageUrl} onChange={e => setImageUrl(e.target.value)} className="border p-2 rounded-lg" />
          <input type="text" placeholder="Descrição" value={description} onChange={e => setDescription(e.target.value)} className="border p-2 rounded-lg col-span-full" />
          
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} />
            Produto Disponível (Desmarque para "Esgotado")
          </label>
        </div>
        
        <div className="flex gap-2">
          <button type="submit" className="bg-black text-white px-4 py-2 rounded-lg font-bold">Salvar</button>
          {editingId && <button type="button" onClick={resetForm} className="bg-gray-200 px-4 py-2 rounded-lg font-bold">Cancelar</button>}
        </div>
      </form>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {products.map(prod => (
          <div key={prod.id} className="bg-white p-4 rounded-xl border border-[#EFEFF3] flex justify-between items-center">
            <div>
              <p className="font-bold">{prod.name}</p>
              <p className="text-sm text-gray-500">R$ {Number(prod.price).toFixed(2)}</p>
              <p className={`text-xs font-bold mt-1 ${prod.available ? 'text-green-600' : 'text-red-600'}`}>
                {prod.available ? 'Disponível' : 'Esgotado'}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(prod)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
              <button onClick={() => handleDelete(prod.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}