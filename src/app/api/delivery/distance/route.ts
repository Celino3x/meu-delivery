import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const { cep, addressNumber } = await request.json()
    if (!cep) return NextResponse.json({ error: 'CEP obrigatório' }, { status: 400 })

    // 1. Busca o endereço no ViaCEP
    const resCep = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
    const dataCep = await resCep.json()

    if (dataCep.erro) return NextResponse.json({ error: 'CEP não encontrado' }, { status: 404 })

    const fullAddress = `${dataCep.logradouro}, ${addressNumber || ''}, ${dataCep.bairro}, ${dataCep.localidade} - ${dataCep.uf}`

    // 2. Busca Coordenadas no OpenStreetMap (Nominatim) - GRÁTIS
    let lat = null
    let lng = null
    try {
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}`, {
        headers: { 'User-Agent': 'MeuDeliveryApp/1.0' }
      })
      const geoData = await geoRes.json()
      if (geoData && geoData.length > 0) {
        lat = Number(geoData[0].lat)
        lng = Number(geoData[0].lon)
      }
    } catch (e) {
      console.log('Erro ao buscar coordenadas', e)
    }

    // 3. Cálculo da Distância (Simulado por enquanto)
    const fakeDistance = Math.floor(Math.random() * 12) + 1 

    // 4. Busca as taxas no banco
    const rates = await prisma.deliveryRate.findMany({ where: { active: true }, orderBy: { minKm: 'asc' } })
    const rate = rates.find(r => fakeDistance >= r.minKm && fakeDistance < r.maxKm)
    const fee = rate ? Number(rate.fee) : 25.00 

    return NextResponse.json({ 
      distanceKm: fakeDistance,
      fee: fee,
      address: fullAddress,
      lat,
      lng
    })
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 })
  }
}