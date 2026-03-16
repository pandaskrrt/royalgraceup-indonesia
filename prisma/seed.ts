// prisma/seed.ts
import { hash } from '@node-rs/argon2'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const adapter = new PrismaMariaDb({
  host: process.env.SECRET_DATABASE_HOSTNAME || 'localhost',
  port: Number(process.env.SECRET_DATABASE_PORT) || 3360,
  database: process.env.SECRET_DATABASE_NAME || 'my-app',
  user: process.env.SECRET_DATABASE_USERNAME || 'root',
  password: process.env.SECRET_DATABASE_PASSWORD || '',
  connectionLimit: 5
})

const db = new PrismaClient({ adapter })

async function main() {
  const passwordHash = await hash('asdfasdf', {
    memoryCost: 19456,
    timeCost: 2,
    outputLen: 32,
    parallelism: 1
  })

  // 1. Admin
  await db.user.create({
    data: {
      name: 'Admin',
      username: 'admin',
      phoneNumber: '08111111111', 
      password: passwordHash,
      role: 'ADMIN'
    }
  })

  // 2. Supplier
  await db.user.create({
    data: {
      name: 'Supplier',
      username: 'supplier',
      phoneNumber: '08222222222', 
      password: passwordHash,
      role: 'SUPPLIER'
    }
  })
}

main()
  .then(async () => {
    await db.$disconnect()
    console.log('Database seeding successfully!')
    process.exit(0)
  })
  .catch(async (e) => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })