const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  // 1. Create a dummy user
  const user = await prisma.user.upsert({
    where: { email: 'demo@flowlo.app' },
    update: {},
    create: {
      email: 'demo@flowlo.app',
      name: 'Demo User',
    },
  })

  // 2. Create a Workspace
  const workspace = await prisma.workspace.upsert({
    where: { slug: 'demo-workspace' },
    update: {},
    create: {
      name: 'Demo Workspace',
      slug: 'demo-workspace',
    },
  })

  // 3. Create a Project
  const project = await prisma.project.upsert({
    where: { id: 'demo' },
    update: {},
    create: {
      id: 'demo',
      name: 'Flowlo Core App',
      description: 'The main board for Flowlo development highlights.',
      type: 'SCRUM',
      workspaceId: workspace.id,
    },
  })

  // 4. Create Columns
  const columnsData = [
    { id: 'col-1', name: 'To Do', order: 1000 },
    { id: 'col-2', name: 'In Progress', order: 2000 },
    { id: 'col-3', name: 'Done', order: 3000 },
  ]

  for (const col of columnsData) {
    await prisma.column.upsert({
      where: { id: col.id },
      update: { name: col.name, order: col.order },
      create: {
        id: col.id,
        name: col.name,
        order: col.order,
        projectId: project.id,
      },
    })
  }

  // 5. Create a Sprint
  await prisma.sprint.upsert({
    where: { id: 'sprint-1' },
    update: {},
    create: {
      id: 'sprint-1',
      name: 'Sprint 1: Core Scrum',
      status: 'ACTIVE',
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      projectId: project.id,
    },
  })

  console.log('Seed completed: Demo project and columns created.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
