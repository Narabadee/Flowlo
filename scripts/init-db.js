const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function init() {
  console.log('Initializing local admin account...')
  try {
    const admin = await prisma.user.upsert({
      where: { id: 'cl-admin-123' },
      update: {},
      create: {
        id: 'cl-admin-123',
        email: 'admin@flowlo.com',
        name: 'Flowlo Admin',
        image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      }
    })
    console.log('Success: Admin account created at cl-admin-123')
    
    await prisma.workspace.upsert({
      where: { slug: 'nexus-local' },
      update: {},
      create: {
        name: 'Nexus Local',
        slug: 'nexus-local',
        description: 'Your high-performance local development environment.',
        members: {
          create: {
            userId: admin.id,
            role: 'ADMIN',
          }
        }
      }
    })
    console.log('Success: Nexus Local workspace created.')
  } catch (e) {
    console.error('Initialization failed:', e)
  } finally {
    await prisma.$disconnect()
  }
}

init()
