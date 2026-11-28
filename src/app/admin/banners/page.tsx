'use client'
import { useState, useEffect } from 'react'
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react'

export default function AdminBanners() {
  const [banners, setBanners] = useState<any[]>([])
  const [imageUrl, setImageUrl] = useState('')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [link, setLink] = useState('')

  const fetchBanners = async () => {
    const res = await fetch('/api/admin/banners')
    setBanners(await res.json())
  }

  useEffect(() => { fetchBanners() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageUrl) return

    await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl, title, subtitle, link })
    })
    
    setImageUrl(''); setTitle(''); setSubtitle(''); setLink('')
    fetchBanners()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Apagar este banner?')) return
    await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' })
    fetchBanners()
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold mb-6">Banners da Página Inicial</h1>
      
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl border border-[#EFEFF3] mb-8 shadow-sm">
        <h2 className="font-bold text-sm mb-4">Adicionar Novo Banner</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="text-xs font-bold text-gray-600 mb-1 block">URL da Imagem (Obrigatório)</label>
            <input type="url" placeholder="https://exemplo.com/imagem.jpg" value={imageUrl} onChange={e => setImageUrl(e.target.value)} className="w-full border p-2 rounded-lg text-sm" required />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 mb-1 block">Link (Opcional - Ao clicar)</label>
            <input type="text" placeholder="https://..." value={link} onChange={e => setLink(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 mb-1 block">Título (Opcional)</label>
            <input type="text" placeholder="Ex: Promoção de Inverno" value={title} onChange={e => setTitle(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-600 mb-1 block">Subtítulo (Opcional)</label>
            <input type="text" placeholder="Ex: Massas com 20% de desconto" value={subtitle} onChange={e => setSubtitle(e.target.value)} className="w-full border p-2 rounded-lg text-sm" />
          </div>
        </div>
        
        <button type="submit" className="bg-[#0F0F12] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 text-sm">
          <Plus size={16} /> Adicionar Banner
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map(b => (
          <div key={b.id} className="bg-white rounded-xl border border-[#EFEFF3] overflow-hidden flex flex-col">
            <div className="h-40 bg-gray-100 relative">
              {b.imageUrl ? (
                <img src={b.imageUrl} alt="Banner" className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400"><ImageIcon size={32} /></div>
              )}
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="font-bold text-lg">{b.title || 'Sem título'}</p>
                <p className="text-sm text-gray-500">{b.subtitle || 'Sem subtítulo'}</p>
              </div>
              <button onClick={() => handleDelete(b.id)} className="mt-4 text-red-500 text-sm font-bold flex items-center gap-1 hover:underline">
                <Trash2 size={14} /> Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}