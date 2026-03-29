import "dotenv/config";
import prisma from "../src/lib/prisma";

async function main() {
  try {
    const user = await prisma.user.upsert({
      where: { email: 'admin@flowlo.com' },
      update: {},
      create: {
        email: 'admin@flowlo.com',
        name: 'Flowlo Admin',
        image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      },
    })
    console.log('User created/found:', user)

    const workspace = await prisma.workspace.upsert({
      where: { slug: 'my-workspace' },
      update: {},
      create: {
        name: 'My Workspace',
        slug: 'my-workspace',
        description: 'Your primary tactical command center.',
        members: {
          create: {
            userId: user.id,
            role: 'ADMIN',
          }
        }
      }
    })
    console.log('Workspace created/found:', workspace)
  } catch (e) {
    console.error(e)
  } finally {
    await prisma.$disconnect()
  }
}

main()
