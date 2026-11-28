import { PrismaClient } from './src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { hash } from 'bcryptjs'
import * as dotenv from 'dotenv'

dotenv.config()

async function main() {
  console.log("🔍 URL do banco:", process.env.DATABASE_URL?.substring(0, 30) + "...")
  
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
  const prisma = new PrismaClient({ adapter })

  const email = 'admin@loja.com'
  const password = 'admin123'
  const passwordHash = await hash(password, 10)

  const user = await prisma.user.upsert({
    where: { email },
    // A MUDANÇA ESTÁ AQUI: Agora ele atualiza a senha se o usuário já existir
    update: {
      passwordHash: passwordHash,
    },
    create: {
      email,
      name: 'Administrador',
      passwordHash,
      role: 'ADMIN',
    },
  })

  console.log('✅ Usuário e senha atualizados com sucesso:', user.email)
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error('❌ Erro grave:', e)
  process.exit(1)
})