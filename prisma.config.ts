import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // A mudança está aqui: process.env em vez de env()
    url: process.env.DATABASE_URL,
  },
})