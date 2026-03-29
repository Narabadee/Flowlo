import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"

export async function GET(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const projectId = params.id
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const columns = await prisma.column.findMany({
    where: { projectId },
    orderBy: {
      order: "asc",
    },
    include: {
      tasks: {
        orderBy: {
          order: "asc",
        },
      },
    },
  })

  return NextResponse.json(columns)
}

export async function POST(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const projectId = params.id
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { name, wipLimit } = await req.json()
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  const lastColumn = await prisma.column.findFirst({
    where: { projectId },
    orderBy: { order: "desc" },
  })

  const order = (lastColumn?.order || 0) + 1000

  const column = await prisma.column.create({
    data: {
      name,
      wipLimit,
      order,
      projectId,
    },
  })

  return NextResponse.json(column)
}
