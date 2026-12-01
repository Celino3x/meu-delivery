'use client'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ShoppingBag, MapPin, Clock, Star, AlertCircle, UtensilsCrossed } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'
import ProductModal from './ProductModal'
import CartDrawer from './CartDrawer'
import BuilderModal from './BuilderModal'
import Carousel from './Carousel'

export default function ClientHome({ 
  categories, 
  settings, 
  builderOptions,
  deliveryRates = [],
  banners = []
}: { 
  categories: any[], 
  settings: any, 
  builderOptions: any[],
  deliveryRates?: any[],
  banners?: any[]
}) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id)
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isBuilderOpen, setIsBuilderOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const cart = useCartStore()
  const totalItems = cart.items.reduce((acc, item) => acc + item.quantity, 0)

  const brandPrimary = settings?.primaryColor || '#C84B31'
  const isStoreOpen = settings?.isOpen ?? true
  const statusMessage = settings?.statusMessage || 'Estamos fechados no momento.'
  const showMenu = settings?.showMenu ?? true

  const suggestedProducts = categories
    .filter(cat => 
      cat.name.toLowerCase().includes('bebida') || 
      cat.name.toLowerCase().includes('sobremesa') ||
      cat.name.toLowerCase().includes('doce')
    )
    .flatMap(cat => cat.products)

  useEffect(() => setMounted(true), [])

  const filteredCategories = categories.filter(cat => {
    if (search) return cat.products.some((p: any) => p.name.toLowerCase().includes(search.toLowerCase()))
    return cat.id === activeCategory
  })

  const handleTryAction = (action: () => void) => {
    if (!isStoreOpen) {
      alert(`A loja está fechada. ${statusMessage}`)
      return
    }
    action()
  }

  const hasProducts = filteredCategories.some(c => c.products.length > 0)
  const hasAnyCategory = categories.length > 0

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#FAF7F2] font-sans text-[#1C1917]">

      {/* BANNER DE LOJA FECHADA */}
      {!isStoreOpen && (
        <div className="w-full bg-red-600 text-white text-center py-3 px-4 flex items-center justify-center gap-2 text-sm font-bold z-50 sticky top-0">
          <AlertCircle size={18} />
          <span>Loja Fechada: {statusMessage}</span>
        </div>
      )}

      <div className="w-full max-w-7xl flex flex-col items-center flex-grow">

        {/* 1. Header */}
        <header className={`sticky ${!isStoreOpen ? 'top-[44px]' : 'top-0'} z-30 w-full h-[72px] bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#1C1917]/10 px-4 md:px-6 flex items-center justify-between gap-4`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl text-white flex items-center justify-center font-serif text-xl font-bold shadow-sm overflow-hidden" style={{ backgroundColor: brandPrimary }}>
              {settings?.logoUrl ? <img src={settings.logoUrl} className="w-full h-full object-cover" alt="Logo" /> : settings?.storeName?.charAt(0) || 'L'}
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold leading-none">{settings?.storeName || 'Minha Loja'}</h1>
              <div className="flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] text-[#6B655E] font-semibold mt-1">
                <span>{settings?.slogan || 'Delivery Online'}</span>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-semibold bg-white border border-[#1C1917]/10 px-4 py-2 rounded-full shadow-sm">
            <MapPin size={14} style={{ color: brandPrimary }} />
            <span>Entregar agora</span>
            <span className="text-[#6B655E]">•</span>
            <span className="text-[#2D5A27]">25–35 min</span>
          </div>

          <button
            type="button"
            onClick={() => handleTryAction(() => setIsCartOpen(true))}
            className={`flex items-center gap-2 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-sm touch-manipulation ${isStoreOpen ? 'bg-[#1C1917]' : 'bg-gray-400 cursor-not-allowed'}`}
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">Sacola</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: isStoreOpen ? brandPrimary : '#666' }}>{totalItems}</span>
          </button>
        </header>

        {/* 2. Hero Section */}
        <section className="w-full px-4 md:px-6 py-6 md:py-10">
          <div className="w-full relative">
            {banners.length > 0 ? (
              <Carousel banners={banners} />
            ) : (
              <div className="w-full h-[300px] md:h-[500px] bg-[#F2ECE1] rounded-[32px] flex items-center justify-center">
                <p className="text-[#6B655E]">Nenhum banner cadastrado.</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8">
            <a
              href={showMenu ? "#cardapio" : "#"}
              onClick={(e) => { if (!showMenu) e.preventDefault() }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 touch-manipulation"
              style={{ backgroundColor: isStoreOpen ? brandPrimary : '#9CA3AF' }}
            >
              <span>Pedir Pratos Prontos</span>
            </a>
            <button
              type="button"
              onClick={() => handleTryAction(() => setIsBuilderOpen(true))}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white border border-[#1C1917]/15 font-semibold px-8 py-4 rounded-2xl shadow-lg transition-all touch-manipulation ${isStoreOpen ? 'hover:bg-[#F2ECE1]' : 'opacity-50 cursor-not-allowed'}`}
            >
              <UtensilsCrossed size={20} style={{ color: isStoreOpen ? brandPrimary : '#9CA3AF' }} />
              <span>Monte sua Massa</span>
            </button>
          </div>
        </section>

        {/* 3. Cardápio */}
        {showMenu && (
          <section id="cardapio" className="w-full px-4 md:px-6 py-12 flex-grow">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: brandPrimary }}>Receitas da Casa</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">Clássicos do Cardápio</h2>
              </div>

              {hasAnyCategory && (
                <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar touch-pan-x">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors touch-manipulation ${activeCategory === cat.id ? 'text-white border-transparent' : 'bg-white text-[#6B655E] border-[#1C1917]/10'}`}
                      style={activeCategory === cat.id ? { backgroundColor: brandPrimary } : {}}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!hasProducts ? (
              <div className="w-full bg-white rounded-3xl border border-[#1C1917]/10 p-16 text-center flex flex-col items-center justify-center shadow-sm">
                <div className="w-20 h-20 bg-[#F2ECE1] rounded-full flex items-center justify-center mb-4 text-4xl">
                  🍝
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#1C1917] mb-2">Em breve mais novidades!</h3>
                <p className="text-[#6B655E]">Estamos preparando novos pratos deliciosos para você.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCategories.map(category => (
                  category.products.map((product: any) => {
                    const isUnavailable = product.available === false

                    return (
                      <article
                        key={product.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (isUnavailable) return alert('Este produto está esgotado no momento.')
                          handleTryAction(() => setSelectedProduct(product))
                        }}
                        className={`w-full text-left bg-white rounded-3xl border border-[#1C1917]/10 overflow-hidden flex flex-col transition-shadow group touch-manipulation ${isUnavailable ? 'opacity-60 cursor-not-allowed' : (isStoreOpen ? 'hover:shadow-xl cursor-pointer' : 'opacity-70 cursor-not-allowed')}`}
                      >
                        <div className="w-full aspect-[16/10] bg-[#F2ECE1] relative overflow-hidden">
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">🍝</div>
                          )}
                          
                          {isUnavailable && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold uppercase tracking-widest text-sm">Esgotado</span>
                            </div>
                          )}

                          {!isUnavailable && (
                            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                              <Clock size={12} style={{ color: brandPrimary }} />
                              <span>25 min</span>
                            </div>
                          )}
                        </div>

                        <div className="p-5 flex flex-col flex-1">
                          <h3 className="font-serif text-xl font-bold leading-snug">{product.name}</h3>
                          <p className="text-xs text-[#6B655E] mt-1 line-clamp-2 flex-1">{product.description}</p>

                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#1C1917]/5">
                            <p className="font-serif text-xl font-bold">R$ {Number(product.price).toFixed(2)}</p>
                            <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] flex items-center justify-center font-bold" style={{ color: isUnavailable ? '#9CA3AF' : brandPrimary }}>
                              +
                            </div>
                          </div>
                        </div>
                      </article>
                    )
                  })
                ))}
              </div>
            )}
          </section>
        )}

      </div>

      {/* 4. FOOTER */}
      <footer className="w-full bg-[#1A1A1A] text-white mt-16 py-12 px-6 pb-24 md:pb-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          
          <div className="text-center md:text-left">
            <h3 className="font-serif text-2xl font-bold mb-1">{settings?.storeName || 'Nonna & Co.'}</h3>
            <p className="text-sm text-gray-400">{settings?.slogan || 'Pastifício Urbano'}</p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 text-xs text-gray-400">
            <span>{settings?.footerText || 'Embalagem 100% Térmica & Reciclável'}</span>
            <span className="hidden md:inline">•</span>
            <span>{settings?.footerAddress || 'Jardins • Pinheiros • Itaim'}</span>
            {settings?.footerEmail && (
              <>
                <span className="hidden md:inline">•</span>
                <a href={`mailto:${settings.footerEmail}`} className="hover:text-white transition-colors">{settings.footerEmail}</a>
              </>
            )}
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-2 text-xs text-gray-500">
             {settings?.footerGoogleUrl && (
               <a href={settings.footerGoogleUrl} target="_blank" className="flex items-center gap-1 hover:text-white transition-colors">
                 <Star size={12} className="fill-yellow-500 text-yellow-500" /> Avalie no Google
               </a>
             )}
             <p>© {new Date().getFullYear()} {settings?.storeName}. Todos os direitos reservados.</p>
          </div>

        </div>
      </footer>

      {/* MODAIS COM PORTAL */}
      {mounted && selectedProduct && createPortal(
        <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} primaryColor={brandPrimary} isStoreOpen={isStoreOpen} />,
        document.body
      )}

      {mounted && isCartOpen && createPortal(
        <CartDrawer onClose={() => setIsCartOpen(false)} primaryColor={brandPrimary} settings={settings} suggestedProducts={suggestedProducts} deliveryRates={deliveryRates} isStoreOpen={isStoreOpen} />,
        document.body
      )}

      {mounted && isBuilderOpen && createPortal(
        <BuilderModal options={builderOptions} onClose={() => setIsBuilderOpen(false)} primaryColor={brandPrimary} isStoreOpen={isStoreOpen} />,
        document.body
      )}
    </div>
  )
}