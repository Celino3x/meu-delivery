'use client'
import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Search, ShoppingBag, MapPin, Clock, Star, UtensilsCrossed, AlertCircle } from 'lucide-react'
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

  const heroProduct = categories.flatMap((c: any) => c.products)[0]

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

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#FAF7F2] font-sans text-[#1C1917]">

      {/* BANNER DE LOJA FECHADA */}
      {!isStoreOpen && (
        <div className="w-full bg-red-600 text-white text-center py-3 px-4 flex items-center justify-center gap-2 text-sm font-bold z-50 sticky top-0">
          <AlertCircle size={18} />
          <span>Loja Fechada: {statusMessage}</span>
        </div>
      )}

      <div className="w-full max-w-7xl flex flex-col items-center">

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
        <section className="w-full px-4 md:px-6 py-8 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F0E7] text-[#2D5A27] text-xs font-semibold border border-[#2D5A27]/15">
                <Star size={12} className="fill-current" />
                <span>Feito com ingredientes selecionados</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight">
                Massa artesanal feita hoje, na sua mesa em <span className="italic underline decoration-4 underline-offset-4" style={{ color: brandPrimary, textDecorationColor: `${brandPrimary}50` }}>30 min.</span>
              </h1>

              <p className="text-[#6B655E] text-base sm:text-lg leading-relaxed max-w-xl">
                Trefilada no bronze para abraçar cada gota do molho e enviada em embalagem térmica selada que preserva o ponto perfeito até a sua porta.
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <a
                  href="#cardapio"
                  className="inline-flex items-center justify-center gap-2.5 text-white font-semibold px-7 py-4 rounded-2xl shadow-lg transition-transform hover:-translate-y-0.5 touch-manipulation"
                  style={{ backgroundColor: isStoreOpen ? brandPrimary : '#9CA3AF' }}
                >
                  <span>Pedir Pratos Prontos</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleTryAction(() => setIsBuilderOpen(true))}
                  className={`inline-flex items-center justify-center gap-2.5 bg-white border border-[#1C1917]/15 font-semibold px-7 py-4 rounded-2xl transition-all touch-manipulation ${isStoreOpen ? 'hover:bg-[#F2ECE1]' : 'opacity-50 cursor-not-allowed'}`}
                >
                  <UtensilsCrossed size={20} style={{ color: isStoreOpen ? brandPrimary : '#9CA3AF' }} />
                  <span>Monte sua Massa</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              {/* O CARROSSEL ENTRA AQUI */}
              {banners.length > 0 ? (
                <Carousel banners={banners} />
              ) : (
                <div className="relative rounded-[32px] overflow-hidden shadow-xl aspect-[4/3] bg-[#F2ECE1] border border-[#1C1917]/10">
                  {heroProduct?.imageUrl ? (
                    <img src={heroProduct.imageUrl} alt="Destaque" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl opacity-30">🍝</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  {heroProduct && (
                    <div className="absolute bottom-6 left-6 right-6 text-white flex justify-between items-end">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-amber-300 font-bold block mb-1">Destaque do Chef</span>
                        <p className="font-serif text-xl font-semibold">{heroProduct.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTryAction(() => setSelectedProduct(heroProduct))}
                        className="bg-white text-black px-4 py-2 rounded-xl text-sm font-bold shadow-lg touch-manipulation"
                      >
                        Ver
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. Cardápio */}
        <section id="cardapio" className="w-full px-4 md:px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: brandPrimary }}>Receitas da Casa</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1">Clássicos do Cardápio</h2>
            </div>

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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map(category => (
              category.products.map((product: any) => (
                <article
                  key={product.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleTryAction(() => setSelectedProduct(product))}
                  className={`w-full text-left bg-white rounded-3xl border border-[#1C1917]/10 overflow-hidden flex flex-col transition-shadow group touch-manipulation ${isStoreOpen ? 'hover:shadow-xl cursor-pointer' : 'opacity-70 cursor-not-allowed'}`}
                >
                  <div className="w-full aspect-[16/10] bg-[#F2ECE1] relative overflow-hidden">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl opacity-30">🍝</div>
                    )}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Clock size={12} style={{ color: brandPrimary }} />
                      <span>25 min</span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-serif text-xl font-bold leading-snug">{product.name}</h3>
                    <p className="text-xs text-[#6B655E] mt-1 line-clamp-2 flex-1">{product.description}</p>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#1C1917]/5">
                      <p className="font-serif text-xl font-bold">R$ {Number(product.price).toFixed(2)}</p>
                      <div className="w-10 h-10 rounded-xl bg-[#F2ECE1] flex items-center justify-center font-bold" style={{ color: brandPrimary }}>
                        +
                      </div>
                    </div>
                  </div>
                </article>
              ))
            ))}
          </div>
        </section>

      </div>

      {/* 4. FOOTER */}
      <footer className="w-full bg-[#1A1A1A] text-white mt-16 py-12 px-6 pb-24 md:pb-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          
          <div className="text-center md:text-left">
            <h3 className="font-serif text-2xl font-bold mb-1">{settings?.storeName || 'Nonna & Co.'}</h3>
            <p className="text-sm text-gray-400">{settings?.slogan || 'Pastifício Urbano'} • Massa fresca artesanal todos os dias</p>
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
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          primaryColor={brandPrimary}
          isStoreOpen={isStoreOpen}
        />,
        document.body
      )}

      {mounted && isCartOpen && createPortal(
        <CartDrawer
          onClose={() => setIsCartOpen(false)}
          primaryColor={brandPrimary}
          settings={settings}
          suggestedProducts={suggestedProducts}
          deliveryRates={deliveryRates}
          isStoreOpen={isStoreOpen}
        />,
        document.body
      )}

      {mounted && isBuilderOpen && createPortal(
        <BuilderModal
          options={builderOptions}
          onClose={() => setIsBuilderOpen(false)}
          primaryColor={brandPrimary}
          isStoreOpen={isStoreOpen}
        />,
        document.body
      )}
    </div>
  )
}