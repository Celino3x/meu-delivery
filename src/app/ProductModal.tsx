'use client'
import { useState } from 'react'
import { X, Minus, Plus } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'

export default function ProductModal({ product, onClose, primaryColor }: any) {
  const [quantity, setQuantity] = useState(1)
  const [selectedOptions, setSelectedOptions] = useState<any[]>([])
  const addItem = useCartStore(state => state.addItem)

  const handleOptionToggle = (group: any, option: any) => {
    const isSelected = selectedOptions.find(o => o.name === option.name)
    
    if (isSelected) {
      setSelectedOptions(selectedOptions.filter(o => o.name !== option.name))
    } else {
      if (group.maxSelect === 1) {
        const groupOptionsNames = group.options.map((o: any) => o.name)
        const filtered = selectedOptions.filter(o => !groupOptionsNames.includes(o.name))
        setSelectedOptions([...filtered, option])
      } else {
        setSelectedOptions([...selectedOptions, option])
      }
    }
  }

  const optionsTotal = selectedOptions.reduce((acc, opt) => acc + opt.price, 0)
  const total = (product.price + optionsTotal) * quantity

  const handleAdd = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      imageUrl: product.imageUrl,
      selectedOptions
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm">
      
      <div className="bg-[var(--surface-card)] w-full max-w-md h-[90vh] sm:h-auto sm:max-h-[90vh] rounded-t-3xl sm:rounded-[var(--radius-card)] overflow-hidden flex flex-col animate-in slide-in-from-bottom-full sm:zoom-in-95 duration-200">
        
        {/* Imagem do Produto */}
        <div className="relative h-56 sm:h-64 bg-[var(--surface-subtle)] flex-shrink-0">
          {product.imageUrl ? (
            <img src={product.imageUrl} className="w-full h-full object-cover" alt={product.name} />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl opacity-40">🍽️</div>
          )}
          <button onClick={onClose} className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm z-10 text-[var(--ink-primary)]">
            <X size={20} />
          </button>
        </div>

        {/* Conteúdo com Scroll */}
        <div className="p-5 overflow-y-auto flex-1">
          <h2 className="text-xl font-extrabold text-[var(--ink-primary)]">{product.name}</h2>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">{product.description}</p>
          <p className="font-extrabold text-xl mt-2" style={{ color: primaryColor }}>R$ {product.price.toFixed(2)}</p>

          {/* Grupos de Customização */}
          {product.optionGroups?.map((group: any) => (
            <div key={group.id} className="mt-6 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-sm text-[var(--ink-primary)]">{group.name}</h3>
                <span className="text-[10px] font-bold bg-[var(--surface-subtle)] px-2 py-1 rounded-md text-[var(--ink-secondary)] uppercase">
                  {group.maxSelect === 1 ? 'Obrigatório 1/1' : 'Opcional 0..N'}
                </span>
              </div>
              
              <div className="space-y-2">
                {group.options.map((option: any) => {
                  const isSelected = selectedOptions.find(o => o.name === option.name)
                  return (
                    <label 
                      key={option.id} 
                      className="flex items-center justify-between p-3 rounded-[var(--radius-control)] border cursor-pointer transition-colors"
                      style={isSelected ? { borderColor: primaryColor, backgroundColor: 'var(--brand-soft)' } : { borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center gap-3">
                        <input 
                          type={group.maxSelect === 1 ? "radio" : "checkbox"}
                          checked={!!isSelected}
                          onChange={() => handleOptionToggle(group, option)}
                          className="w-4 h-4"
                          style={{ accentColor: primaryColor }}
                        />
                        <span className="text-sm font-medium text-[var(--ink-primary)]">{option.name}</span>
                      </div>
                      {option.price > 0 && (
                        <span className="text-xs font-bold text-[var(--ink-secondary)]">+ R$ {option.price.toFixed(2)}</span>
                      )}
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Fixo */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] pb-8 sm:pb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-[var(--surface-subtle)] rounded-[var(--radius-control)] p-1">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-9 h-9 flex items-center justify-center bg-white rounded-lg shadow-sm text-[var(--ink-primary)]"><Minus size={16} /></button>
              <span className="font-bold text-sm w-4 text-center text-[var(--ink-primary)]">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="w-9 h-9 flex items-center justify-center bg-white rounded-lg shadow-sm text-[var(--ink-primary)]"><Plus size={16} /></button>
            </div>
            <button 
              onClick={handleAdd}
              className="flex-1 text-white font-bold py-3.5 rounded-[var(--radius-control)] flex justify-between px-5 shadow-sm"
              style={{ backgroundColor: primaryColor }}
            >
              <span>Adicionar</span>
              <span>R$ {total.toFixed(2)}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}