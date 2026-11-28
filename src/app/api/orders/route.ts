import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Gera o código do pedido
    const generatedCode = `PED-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    const order = await prisma.order.create({
      data: {
        code: generatedCode,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        fulfillmentType: body.fulfillmentType || 'DELIVERY',
        addressStreet: body.addressStreet,
        addressNumber: body.addressNumber,
        addressDistrict: body.addressDistrict,
        addressLat: body.addressLat,
        addressLng: body.addressLng,
        distanceKm: body.distanceKm,
        paymentMethod: body.paymentMethod,
        subtotal: body.subtotal,
        deliveryFee: body.deliveryFee,
        total: body.total,
        items: {
          create: body.items.map((item: any) => ({
            // Verifica se o ID é válido ou se é um item montado
            productId: item.id && !item.id.startsWith('custom-') ? item.id : null,
            name: item.name,
            unitPrice: item.price + (item.selectedOptions?.reduce((a: any, b: any) => a + b.price, 0) || 0),
            quantity: item.quantity
          }))
        }
      }
    })

    return NextResponse.json(order)
  } catch (error: any) {
    console.error("Erro ao criar pedido:", error)
    // Retorna o erro detalhado para o front-end
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}