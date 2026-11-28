import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // 1. Gera o código do pedido (Ex: PED-A4F2)
    const generatedCode = `PED-${Math.random().toString(36).substring(2, 6).toUpperCase()}`

    const order = await prisma.order.create({
      data: {
        code: generatedCode, // <--- SALVANDO O CÓDIGO AQUI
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
            productId: item.id && !item.id.startsWith('custom-') ? item.id : null,
            name: item.name,
            unitPrice: item.price + (item.selectedOptions?.reduce((a: any, b: any) => a + b.price, 0) || 0),
            quantity: item.quantity
          }))
        }
      }
    })

    return NextResponse.json(order)
  } catch (error) {
    console.error("Erro ao criar pedido:", error)
    return NextResponse.json({ error: 'Erro ao criar pedido' }, { status: 500 })
  }
}