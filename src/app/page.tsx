import prisma from '@/lib/prisma'
import { connection } from 'next/server'
import ClientHome from './ClientHome'

function serialize<T>(value: T): T {
  if (value === null || value === undefined) return value
  if (typeof value === 'object') {
    if (typeof (value as any).toNumber === 'function') return (value as any).toNumber() as T
    if (value instanceof Date) return value.toISOString() as unknown as T
    if (Array.isArray(value)) return value.map(serialize) as unknown as T
    const out: any = {}
    for (const key of Object.keys(value as any)) out[key] = serialize((value as any)[key])
    return out
  }
  return value
}

export default async function Home() {
  await connection()

  const settings = await prisma.storeSettings.findUnique({ where: { id: 'singleton' } })
  
  // Busca APENAS categorias ativas e produtos ativos e disponíveis
  const categories = await prisma.category.findMany({ 
    where: { active: true },
    include: { 
      products: { 
        where: { active: true, available: true },
        include: { optionGroups: { include: { options: true } } }
      } 
    },
    orderBy: { sortOrder: 'asc' }
  })

  const builderOptions = await prisma.builderOption.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' }
  })

  const deliveryRates = await prisma.deliveryRate.findMany({
    where: { active: true },
    orderBy: { minKm: 'asc' }
  })

  const banners = await prisma.banner.findMany({
    where: { active: true },
    orderBy: { sortOrder: 'asc' }
  })

  return (
    <ClientHome 
      categories={serialize(categories)} 
      settings={serialize(settings)} 
      builderOptions={serialize(builderOptions)} 
      deliveryRates={serialize(deliveryRates)}
      banners={serialize(banners)}
    />
  )
}