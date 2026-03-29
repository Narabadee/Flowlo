require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })
const { PrismaClient } = require('@prisma/client')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')
const path = require('path')

const dbPath = path.resolve(__dirname, '../prisma/dev.db')
const adapter = new PrismaBetterSqlite3({ url: dbPath })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Starting local seeding...')

  // 1. Create Admin User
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

  // 2. Create Global Workspace
  const workspace = await prisma.workspace.upsert({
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

  // 3. Create a Demo Project
  const project = await prisma.project.create({
    data: {
      name: 'Genesis Project',
      key: 'GEN',
      description: 'The first project created in the local high-speed environment.',
      type: 'KANBAN',
      workspaceId: workspace.id,
    }
  })

  // 4. Create Columns
  const columns = ['To Do', 'In Progress', 'Done']
  for (let i = 0; i < columns.length; i++) {
    await prisma.column.create({
      data: {
        name: columns[i],
        category: columns[i].toUpperCase().replace(' ', '_'),
        order: (i + 1) * 1000,
        projectId: project.id,
      }
    })
  }

  console.log('✅ Seeding complete!')
  console.log(`- Admin: ${admin.email}`)
  console.log(`- Workspace: ${workspace.name}`)
  console.log(`- Project: ${project.name}`)
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
