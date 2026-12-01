'use client'
import { useState, useRef } from 'react'
import { Save, Upload, Loader2, Store, PowerOff, MapPin, Mail, Link as LinkIcon, Eye, EyeOff } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AparenciaClient({ initialData }: { initialData: any }) {
  const [storeName, setStoreName] = useState(initialData?.storeName || 'Minha Loja')
  const [slogan, setSlogan] = useState(initialData?.slogan || '')
  const [primaryColor, setPrimaryColor] = useState(initialData?.primaryColor || '#FF5A1F')
  const [logoUrl, setLogoUrl] = useState(initialData?.logoUrl || '')
  const [whatsappNumber, setWhatsappNumber] = useState(initialData?.whatsappNumber || '')
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(initialData?.freeShippingThreshold || 80)
  
  // Endereço da loja para cálculo de frete
  const [storeAddress, setStoreAddress] = useState(initialData?.storeAddress || '')
  const [storeCity, setStoreCity] = useState(initialData?.storeCity || '')

  // Novos campos do Footer
  const [footerText, setFooterText] = useState(initialData?.footerText || '')
  const [footerAddress, setFooterAddress] = useState(initialData?.footerAddress || '')
  const [footerEmail, setFooterEmail] = useState(initialData?.footerEmail || '')
  const [footerGoogleUrl, setFooterGoogleUrl] = useState(initialData?.footerGoogleUrl || '')

  // Status da Loja
  const [isOpen, setIsOpen] = useState(initialData?.isOpen ?? true)
  const [statusMessage, setStatusMessage] = useState(initialData?.statusMessage || 'Estamos preparando tudo com carinho. Voltamos em instantes!')
  
  // NOVO: Controle do Cardápio
  const [showMenu, setShowMenu] = useState(initialData?.showMenu ?? true)
  
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setLogoUrl(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    setLoading(true)
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        storeName, slogan, primaryColor, logoUrl, whatsappNumber, freeShippingThreshold,
        storeAddress, storeCity,
        isOpen, statusMessage,
        footerText, footerAddress, footerEmail, footerGoogleUrl,
        showMenu // <--- ENVIANDO PARA A API
      })
    })
    setLoading(false)
    router.refresh()
    alert('Configurações salvas com sucesso!')
  }

  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Aparência & Status</h1>
          <p className="text-sm text-[#5A5A66] mt-1">Personalize a loja e controle o funcionamento</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={loading}
          className="bg-[#0F0F12] hover:bg-black text-white px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} 
          Salvar Tudo
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          
          {/* Controle de Status */}
          <div className={`p-6 rounded-2xl border-2 transition-colors ${isOpen ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isOpen ? <Store className="text-green-600" size={28} /> : <PowerOff className="text-red-600" size={28} />}
                <div>
                  <h2 className={`font-bold text-lg ${isOpen ? 'text-green-700' : 'text-red-700'}`}>
                    {isOpen ? 'Loja Aberta' : 'Loja Fechada'}
                  </h2>
                  <p className="text-xs text-gray-600">Recebendo pedidos normalmente</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${isOpen ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${isOpen ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>

            {!isOpen && (
              <div className="mt-4">
                <label className="text-xs font-bold text-red-700 uppercase mb-1 block">Mensagem para o cliente</label>
                <input 
                  type="text" 
                  value={statusMessage} 
                  onChange={e => setStatusMessage(e.target.value)}
                  placeholder="Ex: Voltamos às 18h"
                  className="w-full px-4 py-3 rounded-xl border border-red-200 focus:border-red-500 text-sm" 
                />
              </div>
            )}
          </div>

          {/* Controle de Exibição do Cardápio (NOVO) */}
          <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {showMenu ? <Eye className="text-blue-600" size={28} /> : <EyeOff className="text-gray-400" size={28} />}
                <div>
                  <h2 className="font-bold text-lg text-gray-800">
                    Exibir Cardápio na Home
                  </h2>
                  <p className="text-xs text-gray-600">Mostra a seção de produtos no site.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMenu(!showMenu)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${showMenu ? 'bg-blue-500' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${showMenu ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm">
            <h2 className="font-bold text-sm mb-4">Identidade da Loja</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Logo da Loja</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#EFEFF3] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-[#F6F6F8] h-32"
                >
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <>
                      <Upload size={24} className="text-[#9A9AA8] mb-2" />
                      <span className="text-sm font-medium text-[#5A5A66]">Upload</span>
                    </>
                  )}
                </div>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Nome da Loja</label>
                <input type="text" value={storeName} onChange={e => setStoreName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Slogan</label>
                <input type="text" value={slogan} onChange={e => setSlogan(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">WhatsApp (Pedidos)</label>
                <input type="text" value={whatsappNumber} onChange={e => setWhatsappNumber(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Frete Grátis (R$)</label>
                <input type="number" value={freeShippingThreshold} onChange={e => setFreeShippingThreshold(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
            </div>
          </div>

          {/* Endereço de Origem do Frete */}
          <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm">
            <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
              <MapPin size={18} className="text-gray-500" />
              Localização da Loja (Origem)
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Endereço Completo</label>
                <input type="text" value={storeAddress} onChange={e => setStoreAddress(e.target.value)} placeholder="Ex: Av. Paulista, 1000" className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Cidade / Estado</label>
                <input type="text" value={storeCity} onChange={e => setStoreCity(e.target.value)} placeholder="Ex: São Paulo, SP" className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm">
            <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
              <LinkIcon size={18} className="text-gray-500" />
              Informações do Rodapé
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Texto Extra (Ex: Embalagem)</label>
                <input type="text" value={footerText} onChange={e => setFooterText(e.target.value)} placeholder="Embalagem 100% Térmica..." className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Bairros / Regiões</label>
                <input type="text" value={footerAddress} onChange={e => setFooterAddress(e.target.value)} placeholder="Jardins • Pinheiros..." className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">E-mail de Contato</label>
                <input type="email" value={footerEmail} onChange={e => setFooterEmail(e.target.value)} placeholder="contato@loja.com" className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#5A5A66] uppercase mb-2 block">Link de Avaliação no Google</label>
                <input type="url" value={footerGoogleUrl} onChange={e => setFooterGoogleUrl(e.target.value)} placeholder="https://g.page/r/..." className="w-full px-4 py-3 rounded-xl border border-[#EFEFF3] text-sm" />
              </div>
            </div>
          </div>

        </div>

        {/* Preview e Cores */}
        <div className="space-y-6">
           <div className="bg-white p-6 rounded-2xl border border-[#EFEFF3] shadow-sm">
            <h2 className="font-bold text-sm mb-4">Cor Principal</h2>
            <div className="flex gap-2">
              <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-12 h-12 rounded-lg cursor-pointer border-0 p-0" />
              <input type="text" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="flex-1 px-4 rounded-xl border border-[#EFEFF3] font-mono text-sm uppercase" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}