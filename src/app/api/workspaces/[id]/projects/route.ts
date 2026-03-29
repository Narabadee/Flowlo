import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isAdmin, isMember } from "@/lib/permissions"
import { ProjectType } from "@/lib/constants"

export async function GET(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const workspaceId = params.id

  if (!(await isMember(session.user.id, workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const projects = await prisma.project.findMany({
    where: { workspaceId },
  })

  return NextResponse.json(projects)
}

export async function POST(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const workspaceId = params.id

  if (!(await isAdmin(session.user.id, workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { name, description, type } = await req.json()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  const project = await prisma.project.create({
    data: {
      name,
      description,
      type: (type as ProjectType) || ProjectType.KANBAN,
      workspaceId,
      columns: {
        create: [
          { name: "To Do", order: 1000 },
          { name: "In Progress", order: 2000 },
          { name: "Done", order: 3000 },
        ],
      },
    },
    include: {
      columns: true,
    },
  })

  return NextResponse.json(project)
}
