import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const { cep, addressNumber } = await request.json()
    if (!cep) return NextResponse.json({ error: 'CEP obrigatório' }, { status: 400 })

    // 1. Busca o endereço do cliente no ViaCEP
    const resCep = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
    const dataCep = await resCep.json()

    if (dataCep.erro) return NextResponse.json({ error: 'CEP não encontrado' }, { status: 404 })

    const clientAddress = `${dataCep.logradouro}, ${addressNumber || ''}, ${dataCep.bairro}, ${dataCep.localidade} - ${dataCep.uf}`

    // 2. Busca o endereço da LOJA no banco de dados
    const settings = await prisma.storeSettings.findUnique({ where: { id: 'singleton' } })
    
    // Se a loja não tiver endereço cadastrado, usa um padrão
    const storeAddress = `${settings?.storeAddress || 'Av. Paulista'}, ${settings?.storeCity || 'São Paulo'}`

    let distanceKm = 5 // Valor padrão

    try {
      // 3. Usa o OpenStreetMap (Nominatim) para pegar Lat/Lng da Loja e do Cliente
      const geoStore = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(storeAddress)}`, { headers: { 'User-Agent': 'DeliveryApp/1.0' } }).then(r => r.json())
      const geoClient = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(clientAddress)}`, { headers: { 'User-Agent': 'DeliveryApp/1.0' } }).then(r => r.json())

      if (geoStore.length > 0 && geoClient.length > 0) {
        const lat1 = Number(geoStore[0].lat)
        const lon1 = Number(geoStore[0].lon)
        const lat2 = Number(geoClient[0].lat)
        const lon2 = Number(geoClient[0].lon)

        // 4. Calcula a distância real entre os dois pontos (Fórmula de Haversine)
        const R = 6371 // Raio da Terra em km
        const dLat = (lat2 - lat1) * Math.PI / 180
        const dLon = (lon2 - lon1) * Math.PI / 180
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
        distanceKm = Number((R * c).toFixed(1))
      }
    } catch (e) {
      console.log("Erro no geocoding, usando distância padrão.")
    }

    // 5. Busca a taxa no banco baseada na distância calculada
    const rates = await prisma.deliveryRate.findMany({ where: { active: true }, orderBy: { minKm: 'asc' } })
    const rate = rates.find(r => distanceKm >= r.minKm && distanceKm < r.maxKm)
    
    // Se a distância for maior que a última faixa cadastrada, cobra a taxa da última
    const fee = rate ? Number(rate.fee) : (rates.length > 0 ? Number(rates[rates.length - 1].fee) : 15.00)

    return NextResponse.json({ 
      distanceKm,
      fee,
      address: clientAddress
    })
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 })
  }
}