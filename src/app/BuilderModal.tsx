'use client'
import { useState } from 'react'
import { X, Check, Plus, Minus, ChefHat } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'

export default function BuilderModal({ options, onClose, primaryColor }: any) {
  const [step, setStep] = useState(1)
  
  // AJUSTE: MOLHO agora é um array (múltipla escolha)
  const [selection, setSelection] = useState<any>({
    FORMATO: null, 
    MOLHO: [], // <--- MUDOU AQUI
    BASE: null, 
    EXTRAS: [], 
    FINALIZACAO: []
  })
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore(state => state.addItem)

  // Agrupa opções
  const formatos = options.filter((o: any) => o.stepType === 'FORMATO')
  const molhos = options.filter((o: any) => o.stepType === 'MOLHO')
  const bases = options.filter((o: any) => o.stepType === 'BASE')
  const extras = options.filter((o: any) => o.stepType === 'EXTRAS')
  const finalizacoes = options.filter((o: any) => o.stepType === 'FINALIZACAO')

  const handleSelectSingle = (type: string, option: any) => {
    setSelection({ ...selection, [type]: option })
    // Avança para o próximo passo automaticamente
    if (step < 5) setStep(step + 1)
  }

  const handleToggleMulti = (type: string, option: any) => {
    const current = selection[type]
    const isSelected = current.find((o: any) => o.id === option.id)
    if (isSelected) {
      setSelection({ ...selection, [type]: current.filter((o: any) => o.id !== option.id) })
    } else {
      setSelection({ ...selection, [type]: [...current, option] })
    }
  }

  const calculateTotal = () => {
    let total = 0
    if (selection.FORMATO) total += Number(selection.FORMATO.price)
    
    // AJUSTE: Soma todos os molhos selecionados
    selection.MOLHO.forEach((m: any) => total += Number(m.price))
    
    if (selection.BASE) total += Number(selection.BASE.price)
    selection.EXTRAS.forEach((e: any) => total += Number(e.price))
    selection.FINALIZACAO.forEach((f: any) => total += Number(f.price))
    
    return total * quantity
  }

  const handleAdd = () => {
    // AJUSTE: Valida se escolheu formato, base e PELO MENOS UM molho
    if (!selection.FORMATO || !selection.BASE || selection.MOLHO.length === 0) {
      return alert('Por favor, escolha o formato, a base e pelo menos um molho.')
    }
    
    // AJUSTE: Monta o nome do prato juntando os molhos (ex: "Penne ao Bolonhesa, Branco")
    const saucesNames = selection.MOLHO.map((m: any) => m.name).join(', ')
    const name = `${selection.FORMATO.name} ao ${saucesNames}`
    
    const opts = []
    if (selection.BASE) opts.push(selection.BASE)
    
    // Adiciona os molhos ao array de opções
    selection.MOLHO.forEach((m: any) => opts.push(m))
    
    selection.EXTRAS.forEach((e: any) => opts.push(e))
    selection.FINALIZACAO.forEach((f: any) => opts.push(f))

    // AJUSTE: Preço base do prato é Formato + Base. Os molhos vão detalhados nas opções.
    const basePrice = Number(selection.FORMATO.price) + Number(selection.BASE.price)

    addItem({
      id: `custom-${Date.now()}`,
      name,
      price: basePrice,
      quantity,
      selectedOptions: opts
    })
    onClose()
  }

  const STEPS = [
    { id: 1, name: 'Massa' },
    { id: 2, name: 'Molho' },
    { id: 3, name: 'Base' },
    { id: 4, name: 'Extras' },
    { id: 5, name: 'Final' }
  ]

  return (
    <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-[#FAF7F2] w-full max-w-4xl h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-[32px] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-5 bg-white border-b border-[#1C1917]/10 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: primaryColor }}>
              <ChefHat size={20} />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold">Monte sua Massa</h2>
              <p className="text-xs text-[#6B655E]">Personalize cada detalhe.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 bg-[#F2ECE1] rounded-full hover:bg-[#1C1917] hover:text-white transition-colors touch-manipulation">
            <X size={20} />
          </button>
        </div>

        {/* Steps Progress */}
        <div className="flex gap-2 p-4 overflow-x-auto hide-scrollbar bg-white border-b border-[#1C1917]/5 touch-pan-x">
          {STEPS.map(s => (
            <button 
              key={s.id} 
              type="button"
              onClick={() => setStep(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors touch-manipulation ${step === s.id ? 'text-white' : 'bg-[#F2ECE1] text-[#6B655E]'}`}
              style={step === s.id ? { backgroundColor: primaryColor } : {}}
            >
              {s.id}. {s.name}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          
          {/* STEP 1: FORMATO (Única escolha) */}
          {step === 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {formatos.length === 0 && <p className="col-span-full text-center text-sm text-[#6B655E]">Nenhum formato cadastrado no admin.</p>}
              {formatos.map((f: any) => (
                <button 
                  key={f.id} 
                  type="button"
                  onClick={() => handleSelectSingle('FORMATO', f)} 
                  className={`p-4 rounded-2xl border text-left flex flex-col gap-2 touch-manipulation ${selection.FORMATO?.id === f.id ? 'border-2' : 'border-[#1C1917]/10'}`} 
                  style={selection.FORMATO?.id === f.id ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
                >
                  <span className="text-2xl">🍝</span>
                  <span className="font-bold text-sm">{f.name}</span>
                  {Number(f.price) > 0 && <span className="text-xs font-bold" style={{ color: primaryColor }}>+ R$ {Number(f.price).toFixed(2)}</span>}
                </button>
              ))}
            </div>
          )}

          {/* STEP 2: MOLHO (Múltipla escolha) */}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-[#6B655E] mb-2">Você pode escolher mais de um molho.</p>
              {molhos.length === 0 && <p className="text-center text-sm text-[#6B655E]">Nenhum molho cadastrado.</p>}
              {molhos.map((m: any) => {
                // Verifica se este molho já está no array de selecionados
                const isSelected = selection.MOLHO.some((sel: any) => sel.id === m.id)
                return (
                  <button 
                    key={m.id} 
                    type="button"
                    onClick={() => handleToggleMulti('MOLHO', m)} 
                    className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center touch-manipulation ${isSelected ? 'border-2' : 'border-[#1C1917]/10'}`} 
                    style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'text-white' : 'border-[#1C1917]/20'}`} style={isSelected ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}>
                        {isSelected && <Check size={12} />}
                      </div>
                      <span className="font-bold text-sm">{m.name}</span>
                    </div>
                    {Number(m.price) > 0 ? <span className="font-bold text-sm">+ R$ {Number(m.price).toFixed(2)}</span> : <span className="text-xs text-[#6B655E]">Incluso</span>}
                  </button>
                )
              })}
            </div>
          )}

          {/* STEP 3: BASE (Única escolha) */}
          {step === 3 && (
            <div className="space-y-3">
              {bases.length === 0 && <p className="text-center text-sm text-[#6B655E]">Nenhuma base cadastrada.</p>}
              {bases.map((b: any) => (
                <button 
                  key={b.id} 
                  type="button"
                  onClick={() => handleSelectSingle('BASE', b)} 
                  className={`w-full p-4 rounded-2xl border text-left flex justify-between items-center touch-manipulation ${selection.BASE?.id === b.id ? 'border-2' : 'border-[#1C1917]/10'}`} 
                  style={selection.BASE?.id === b.id ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
                >
                  <span className="font-bold text-sm">{b.name}</span>
                  {Number(b.price) > 0 ? <span className="font-bold text-sm">+ R$ {Number(b.price).toFixed(2)}</span> : <span className="text-xs text-[#6B655E]">Incluso</span>}
                </button>
              ))}
            </div>
          )}

          {/* STEP 4: EXTRAS (Múltipla escolha) */}
          {step === 4 && (
            <div className="grid grid-cols-2 gap-3">
              {extras.length === 0 && <p className="col-span-full text-center text-sm text-[#6B655E]">Nenhum extra cadastrado.</p>}
              {extras.map((e: any) => {
                const isSelected = selection.EXTRAS.find((x: any) => x.id === e.id)
                return (
                  <button 
                    key={e.id} 
                    type="button"
                    onClick={() => handleToggleMulti('EXTRAS', e)} 
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 touch-manipulation ${isSelected ? 'border-2' : 'border-[#1C1917]/10'}`} 
                    style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
                  >
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'text-white' : 'border-[#1C1917]/20'}`} style={isSelected ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}>
                      {isSelected && <Check size={12} />}
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-sm block">{e.name}</span>
                      {Number(e.price) > 0 && <span className="text-xs font-bold" style={{ color: primaryColor }}>+ R$ {Number(e.price).toFixed(2)}</span>}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {/* STEP 5: FINALIZACAO (Múltipla escolha) */}
          {step === 5 && (
            <div className="grid grid-cols-2 gap-3">
              {finalizacoes.length === 0 && <p className="col-span-full text-center text-sm text-[#6B655E]">Nenhuma finalização cadastrada.</p>}
              {finalizacoes.map((f: any) => {
                const isSelected = selection.FINALIZACAO.find((x: any) => x.id === f.id)
                return (
                  <button 
                    key={f.id} 
                    type="button"
                    onClick={() => handleToggleMulti('FINALIZACAO', f)} 
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 touch-manipulation ${isSelected ? 'border-2' : 'border-[#1C1917]/10'}`} 
                    style={isSelected ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : {}}
                  >
                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'text-white' : 'border-[#1C1917]/20'}`} style={isSelected ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}>
                      {isSelected && <Check size={12} />}
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-sm block">{f.name}</span>
                      {Number(f.price) > 0 && <span className="text-xs font-bold" style={{ color: primaryColor }}>+ R$ {Number(f.price).toFixed(2)}</span>}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[#1C1917]/10 bg-white">
          <div className="flex items-center justify-between mb-4">
             <div>
               <p className="text-xs text-[#6B655E]">Total do prato</p>
               <p className="font-serif text-2xl font-bold" style={{ color: primaryColor }}>R$ {calculateTotal().toFixed(2)}</p>
             </div>
             <div className="flex items-center gap-3 bg-[#F2ECE1] rounded-xl p-1">
                <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm touch-manipulation"><Minus size={16} /></button>
                <span className="font-bold w-4 text-center">{quantity}</span>
                <button type="button" onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm touch-manipulation"><Plus size={16} /></button>
             </div>
          </div>
          
          <button type="button" onClick={handleAdd} className="w-full text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg touch-manipulation" style={{ backgroundColor: primaryColor }}>
            <Plus size={20} /> Adicionar ao Pedido
          </button>
        </div>

      </div>
    </div>
  )
}