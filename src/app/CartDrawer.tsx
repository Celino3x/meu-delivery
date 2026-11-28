'use client'
import { useState, useEffect } from 'react'
import { X, Minus, Plus, ShoppingBag, MapPin, Loader2, ArrowRight, Tag, CheckCircle2 } from 'lucide-react'
import { useCartStore } from '@/store/useCartStore'

export default function CartDrawer({ onClose, primaryColor, settings, suggestedProducts }: any) {
  const cart = useCartStore()
  const [step, setStep] = useState<'cart' | 'checkout'>('cart')
  
  const [orderCreated, setOrderCreated] = useState<any>(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [cep, setCep] = useState('')
  const [street, setStreet] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [city, setCity] = useState('')
  const [addressNumber, setAddressNumber] = useState('')
  const [complement, setComplement] = useState('')
  const [payment, setPayment] = useState('PIX')
  
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  const [loadingCoupon, setLoadingCoupon] = useState(false)

  const [loadingCep, setLoadingCep] = useState(false)
  const [loadingGps, setLoadingGps] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [distance, setDistance] = useState<number | null>(null)
  const [deliveryFee, setDeliveryFee] = useState(0)
  const [coordinates, setCoordinates] = useState<{lat: number, lng: number} | null>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous || '' }
  }, [])

  const subtotal = cart.getTotal()
  const discountAmount = appliedCoupon ? (subtotal * (appliedCoupon.discountPercent / 100)) : 0
  const total = subtotal - discountAmount + deliveryFee
  
  const FREE_SHIPPING_THRESHOLD = Number(settings?.freeShippingThreshold) || 80.00
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD
  const shippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  useEffect(() => {
    if (isFreeShipping && step === 'checkout') {
      setDeliveryFee(0)
      setDistance(0) 
    }
  }, [isFreeShipping, step])

  const fetchCep = async () => {
    if (!cep || cep.length < 8) return alert('Digite um CEP válido primeiro.')
    setLoadingCep(true)
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      const data = await res.json()
      if (data.erro) {
        alert('CEP não encontrado.')
        return
      }
      setStreet(data.logradouro)
      setNeighborhood(data.bairro)
      setCity(`${data.localidade} - ${data.uf}`)
    } catch (error) {
      alert('Erro ao buscar CEP.')
    } finally {
      setLoadingCep(false)
    }
  }

  const calculateFee = async () => {
    if (!addressNumber) return alert('Por favor, digite o número da casa.')
    
    setLoadingCep(true)
    try {
      const res = await fetch('/api/delivery/distance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cep, addressNumber })
      })
      const data = await res.json()
      
      if (data.error) {
        alert(data.error)
        return
      }

      setDistance(data.distanceKm)
      setDeliveryFee(data.fee)
      if (data.lat && data.lng) {
        setCoordinates({ lat: data.lat, lng: data.lng })
      }
    } catch (error) {
      alert('Erro ao calcular entrega.')
    } finally {
      setLoadingCep(false)
    }
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      return alert('Seu navegador não suporta geolocalização.')
    }

    setLoadingGps(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        setCoordinates({ lat: latitude, lng: longitude })
        
        setDistance(5) 
        setDeliveryFee(isFreeShipping ? 0 : 10.00) 
        
        alert('Localização capturada com sucesso!')
        setLoadingGps(false)
      },
      (error) => {
        alert('Não foi possível obter sua localização. Verifique as permissões.')
        setLoadingGps(false)
      },
      { enableHighAccuracy: true }
    )
  }

  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setLoadingCoupon(true)
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode })
      })
      const data = await res.json()
      if (data.error) {
        alert(data.error)
        setAppliedCoupon(null)
      } else {
        setAppliedCoupon(data)
      }
    } catch (error) {
      alert('Erro ao validar cupom.')
    } finally {
      setLoadingCoupon(false)
    }
  }

  const handleCheckout = async () => {
    if (cart.items.length === 0) return
    
    const hasAddress = (street && addressNumber) || coordinates;
    
    if (!isFreeShipping && (!name || !phone || !hasAddress)) {
      return alert('Preencha nome, telefone e o endereço (CEP+Número ou Localização GPS).')
    }
    if (isFreeShipping && (!name || !phone)) {
      return alert('Preencha seu nome e telefone.')
    }

    setIsRedirecting(true)

    const fullAddress = street && addressNumber 
      ? `${street}, ${addressNumber} ${complement ? `- ${complement}` : ''}, ${neighborhood} - ${city}`
      : 'Endereço via GPS'

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          fulfillmentType: 'DELIVERY',
          addressStreet: street || 'Via GPS',
          addressNumber: addressNumber || 'S/N',
          addressDistrict: neighborhood || '',
          addressLat: coordinates?.lat || null,
          addressLng: coordinates?.lng || null,
          distanceKm: distance,
          paymentMethod: payment,
          subtotal: subtotal,
          deliveryFee: deliveryFee,
          total: total,
          items: cart.items
        })
      })

      // CORREÇÃO AQUI: Verifica se a API deu erro antes de mostrar a tela de sucesso
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Erro ao criar o pedido.')
      }
      
      const orderData = await res.json()

      let message = `*NOVO PEDIDO #${orderData.code}*\n\n*Cliente:* ${name}\n*Telefone:* ${phone}\n`
      if (!isFreeShipping) {
         message += `*Endereço:* ${fullAddress}\n`
         message += `*Distância:* ${distance ? distance : 'A combinar'} km\n`
      }
      message += `*Pagamento:* ${payment}\n`
      if (appliedCoupon) message += `*Cupom:* ${appliedCoupon.code}\n`
      if (coordinates) message += `*Localização:* https://maps.google.com/?q=${coordinates.lat},${coordinates.lng}\n`
      
      message += `\n*ITENS:*\n`
      cart.items.forEach(item => {
        message += `*${item.quantity}x ${item.name}*\n`
        
        if (item.selectedOptions && item.selectedOptions.length > 0) {
          item.selectedOptions.forEach((opt: any) => {
            message += `   + ${opt.name}\n`
          })
        }
        
        const optTotal = item.selectedOptions?.reduce((a: any, b: any) => a + b.price, 0) || 0
        message += `   R$ ${((item.price + optTotal) * item.quantity).toFixed(2)}\n`
      })

      message += `\n*Subtotal:* R$ ${subtotal.toFixed(2)}\n`
      if (discountAmount > 0) message += `*Desconto:* -R$ ${discountAmount.toFixed(2)}\n`
      message += `*Entrega:* ${isFreeShipping ? 'GRÁTIS' : `R$ ${deliveryFee.toFixed(2)}`}\n`
      message += `*TOTAL: R$ ${total.toFixed(2)}*`

      // SALVA A MENSAGEM COMPLETA PARA O CASO DO REDIRECIONAMENTO AUTOMÁTICO FALHAR
      sessionStorage.setItem('whatsapp_message', message)
      setOrderCreated(orderData)

      const rawPhone = settings?.whatsappNumber || '5511999999999'
      const cleanPhone = rawPhone.replace(/\D/g, '') 
      const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      
      cart.clearCart()
      
      // Tenta abrir o WhatsApp após 1.5 segundos
      setTimeout(() => { window.location.assign(url) }, 1500)

    } catch (error: any) {
      // CORREÇÃO AQUI: Mostra o erro real caso o banco recuse o pedido
      alert(error.message || 'Erro ao processar pedido.')
      setIsRedirecting(false)
    }
  }

  const handleAddSuggestion = (product: any) => {
    cart.addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
      selectedOptions: []
    })
  }

  if (orderCreated) {
    return (
      <div className="fixed inset-0 z-[9999] w-screen h-screen flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-8 text-center animate-in zoom-in-95 duration-300 shadow-2xl">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#1C1917] mb-2">Pedido Recebido!</h2>
          <p className="text-[#6B655E] mb-6">Seu pedido foi registrado com sucesso. Você será redirecionado para o WhatsApp da loja.</p>
          
          <div className="bg-[#FAF7F2] border border-[#1C1917]/10 rounded-2xl p-4 mb-8">
            <p className="text-xs font-bold text-[#6B655E] uppercase mb-1">Número do Pedido</p>
            <p className="font-serif text-3xl font-bold" style={{ color: primaryColor }}>#{orderCreated.code}</p>
          </div>

          <div className="flex flex-col gap-3">
             <button 
              onClick={() => {
                const rawPhone = settings?.whatsappNumber || '5511999999999'
                const cleanPhone = rawPhone.replace(/\D/g, '') 
                
                // Pega a mensagem completa salva
                const savedMessage = sessionStorage.getItem('whatsapp_message') || `Olá, acabei de fazer o pedido #${orderCreated.code}`
                
                window.location.assign(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(savedMessage)}`)
              }} 
              className="w-full text-white font-bold py-4 rounded-2xl shadow-lg touch-manipulation" 
              style={{ backgroundColor: primaryColor }}
            >
              Abrir WhatsApp
            </button>
            <button onClick={onClose} className="w-full py-4 rounded-2xl font-bold text-sm text-[#6B655E] hover:bg-gray-50 touch-manipulation">
              Fechar
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[9999] w-screen h-screen flex justify-end bg-black/60 backdrop-blur-sm">
      <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 w-full h-full cursor-default bg-transparent" />
      
      <div className="relative bg-[#FAF7F2] w-full max-w-md h-full flex flex-col animate-in slide-in-from-right-full duration-300 shadow-2xl">
        
        <div className="p-5 bg-white border-b border-[#1C1917]/10 flex justify-between items-center">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            {step === 'cart' ? <><ShoppingBag size={20} style={{ color: primaryColor }} /> Sua Sacola</> : <><MapPin size={20} style={{ color: primaryColor }} /> Finalizar</>}
          </h2>
          <button type="button" onClick={onClose} className="p-2 bg-[#F2ECE1] rounded-full touch-manipulation">
            <X size={20} />
          </button>
        </div>

        {step === 'cart' && (
          <div className="px-5 py-3 bg-[#E8F0E7] border-b border-[#2D5A27]/15">
            <div className="flex justify-between text-xs font-semibold text-[#2D5A27] mb-1.5">
              <span>{isFreeShipping ? '🎉 Você ganhou Frete Grátis!' : `Faltam R$ ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} para Frete Grátis`}</span>
            </div>
            <div className="w-full h-2 bg-white rounded-full border border-[#2D5A27]/20 overflow-hidden">
              <div className="h-full bg-[#2D5A27] transition-all duration-500" style={{ width: `${shippingProgress}%` }}></div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {step === 'cart' ? (
            cart.items.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingBag size={40} className="mx-auto text-[#6B655E] mb-4" />
                <p className="font-serif text-xl font-bold">Sua sacola está vazia</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.items.map((item, index) => {
                  const itemOptionsTotal = item.selectedOptions?.reduce((a: any, b: any) => a + b.price, 0) || 0
                  const itemTotal = (item.price + itemOptionsTotal) * item.quantity
                  return (
                    <div key={index} className="flex gap-3 bg-white p-4 rounded-2xl border border-[#1C1917]/10 shadow-sm">
                      <div className="flex-1">
                        <h3 className="font-bold text-base">{item.name}</h3>
                        {item.selectedOptions?.map((opt: any, i: number) => (
                          <p key={i} className="text-xs text-[#6B655E]">+ {opt.name}</p>
                        ))}
                        <p className="font-bold text-sm mt-2" style={{ color: primaryColor }}>R$ {itemTotal.toFixed(2)}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="flex items-center gap-2 bg-[#FAF7F2] rounded-xl p-1 border">
                          <button type="button" onClick={() => cart.updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 bg-white rounded-lg shadow-sm flex items-center justify-center touch-manipulation"><Minus size={14} /></button>
                          <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                          <button type="button" onClick={() => cart.updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 bg-white rounded-lg shadow-sm flex items-center justify-center touch-manipulation"><Plus size={14} /></button>
                        </div>
                        <button type="button" onClick={() => cart.removeItem(item.id)} className="text-[10px] text-red-500 font-bold touch-manipulation">Remover</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          ) : (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-[#6B655E] uppercase mb-1 block">Seu Nome</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl border text-base bg-white" placeholder="Como podemos te chamar?" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#6B655E] uppercase mb-1 block">WhatsApp</label>
                <input type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-3 rounded-xl border text-base bg-white" placeholder="(11) 99999-9999" />
              </div>
              
              {!isFreeShipping && (
                <div className="space-y-4 p-4 bg-white rounded-2xl border border-[#1C1917]/10">
                  
                  <button 
                    type="button" 
                    onClick={handleGetLocation} 
                    disabled={loadingGps}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold text-sm border border-blue-200 touch-manipulation"
                  >
                    {loadingGps ? <Loader2 className="animate-spin" size={16} /> : <MapPin size={16} />}
                    Usar minha localização atual
                  </button>

                  <div className="flex items-center gap-2 text-xs text-gray-400 before:flex-1 before:h-px before:bg-gray-200 after:flex-1 after:h-px after:bg-gray-200">
                    ou digite o CEP
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#6B655E] mb-1 block">CEP</label>
                    <div className="flex gap-2">
                      <input type="text" inputMode="numeric" value={cep} onChange={e => setCep(e.target.value)} placeholder="00000-000" maxLength={9} className="flex-1 p-3 border rounded-xl bg-white" />
                      <button type="button" onClick={fetchCep} disabled={loadingCep} className="bg-[#1C1917] text-white px-4 rounded-xl text-sm font-bold disabled:opacity-50 touch-manipulation">
                        {loadingCep ? <Loader2 className="animate-spin" size={16} /> : 'Buscar'}
                      </button>
                    </div>
                  </div>

                  {street && (
                    <>
                      <div>
                        <label className="text-xs font-bold text-[#6B655E] mb-1 block">Rua / Logradouro</label>
                        <input type="text" value={street} onChange={e => setStreet(e.target.value)} className="w-full p-3 border rounded-xl bg-gray-50 text-sm" />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="text-xs font-bold text-[#6B655E] mb-1 block">Número</label>
                          <input type="text" value={addressNumber} onChange={e => setAddressNumber(e.target.value)} placeholder="Ex: 123" className="w-full p-3 border rounded-xl text-sm" required />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-bold text-[#6B655E] mb-1 block">Complemento</label>
                          <input type="text" value={complement} onChange={e => setComplement(e.target.value)} placeholder="Ex: Apto 42" className="w-full p-3 border rounded-xl text-sm" />
                        </div>
                      </div>
                      {!distance && (
                        <button type="button" onClick={calculateFee} disabled={loadingCep} className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-bold touch-manipulation">
                          Calcular taxa para este endereço
                        </button>
                      )}
                      {distance && (
                        <p className="text-xs font-bold text-[#2D5A27] bg-[#E8F0E7] p-2 rounded-lg flex items-center gap-1">
                          <MapPin size={14} /> Distância: {distance} km | Taxa: R$ {deliveryFee.toFixed(2)}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}

              {isFreeShipping && (
                <div className="p-4 bg-[#E8F0E7] rounded-2xl border border-[#2D5A27]/20">
                  <p className="text-sm font-bold text-[#2D5A27] flex items-center gap-2">
                    <MapPin size={16} /> Frete Grátis Aplicado!
                  </p>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-[#6B655E] uppercase mb-1 block">Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {['PIX', 'Cartão', 'Dinheiro'].map(metodo => (
                    <button key={metodo} type="button" onClick={() => setPayment(metodo)} className={`py-2.5 rounded-xl text-xs font-bold border transition-colors touch-manipulation ${payment === metodo ? 'text-white border-transparent' : 'border-[#1C1917]/10 text-[#6B655E] bg-white'}`} style={payment === metodo ? { backgroundColor: primaryColor } : {}}>
                      {metodo}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'cart' && cart.items.length > 0 && suggestedProducts && suggestedProducts.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#1C1917]/10">
              <h3 className="font-serif font-bold text-lg mb-3">Que tal complementar?</h3>
              <div className="grid grid-cols-2 gap-3">
                {suggestedProducts.map((prod: any) => (
                  <div key={prod.id} className="bg-white p-3 rounded-xl border border-[#1C1917]/10 flex flex-col justify-between">
                    <div>
                      <p className="text-sm font-bold leading-tight">{prod.name}</p>
                      <p className="text-xs font-bold mt-1" style={{ color: primaryColor }}>R$ {Number(prod.price).toFixed(2)}</p>
                    </div>
                    <button type="button" onClick={() => handleAddSuggestion(prod)} className="mt-3 w-full py-1.5 rounded-lg text-xs font-bold text-white touch-manipulation" style={{ backgroundColor: primaryColor }}>+ Adicionar</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="p-5 border-t border-[#1C1917]/10 bg-white pb-8 sm:pb-5">
            
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B655E]" />
                <input 
                  type="text" 
                  value={couponCode} 
                  onChange={e => setCouponCode(e.target.value.toUpperCase())} 
                  placeholder="Cupom de desconto" 
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#1C1917]/10 text-sm bg-[#FAF7F2] uppercase" 
                  disabled={!!appliedCoupon}
                />
              </div>
              {!appliedCoupon ? (
                <button type="button" onClick={handleApplyCoupon} disabled={loadingCoupon || !couponCode} className="bg-[#1C1917] text-white px-4 rounded-xl font-bold text-sm touch-manipulation">
                  {loadingCoupon ? '...' : 'Aplicar'}
                </button>
              ) : (
                <button type="button" onClick={() => { setAppliedCoupon(null); setCouponCode(''); }} className="text-red-500 px-2 font-bold text-xs touch-manipulation">
                  Remover
                </button>
              )}
            </div>

            <div className="space-y-2 mb-5">
              <div className="flex justify-between text-sm text-[#6B655E]">
                <span>Subtotal</span>
                <span className="font-medium text-[#1C1917]">R$ {subtotal.toFixed(2)}</span>
              </div>
              
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-[#2D5A27] font-bold">
                  <span>Desconto ({appliedCoupon.code})</span>
                  <span>- R$ {discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-[#6B655E]">
                <span>Taxa de Entrega</span>
                <span className="font-medium text-[#1C1917]">
                  {isFreeShipping ? 'GRÁTIS' : (step === 'cart' ? 'A calcular' : `R$ ${deliveryFee.toFixed(2)}`)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-xl pt-3 border-t border-[#1C1917]/10">
                <span className="font-serif">Total</span>
                <span className="font-serif" style={{ color: primaryColor }}>R$ {total.toFixed(2)}</span>
              </div>
            </div>
            
            {step === 'cart' ? (
              <button type="button" onClick={() => setStep('checkout')} className="w-full text-white font-bold py-4 rounded-2xl flex justify-center items-center gap-2 shadow-lg touch-manipulation" style={{ backgroundColor: primaryColor }}>
                <span>Continuar para Entrega</span><ArrowRight size={18} />
              </button>
            ) : (
              <div className="flex gap-2">
                <button type="button" onClick={() => setStep('cart')} className="px-5 py-4 rounded-2xl border font-bold text-sm text-[#6B655E] touch-manipulation">Voltar</button>
                <button type="button" onClick={handleCheckout} disabled={isRedirecting} className="flex-1 text-white font-bold py-4 rounded-2xl flex justify-center items-center disabled:opacity-50 shadow-lg touch-manipulation" style={{ backgroundColor: primaryColor }}>
                  {isRedirecting ? 'Enviando...' : 'Enviar via WhatsApp'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}