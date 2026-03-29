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
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })
  if (!(await isMember(session.user.id, project.workspaceId))) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const epics = await prisma.epic.findMany({
    where: { projectId },
    include: { _count: { select: { tasks: true } } },
    orderBy: { createdAt: "asc" }
  })

  return NextResponse.json(epics)
}

export async function POST(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const projectId = params.id
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 })
  if (!(await isMember(session.user.id, project.workspaceId))) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { name, description, color } = await req.json()
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 })

  const epic = await prisma.epic.create({
    data: { name, description, color: color || "#3b82f6", projectId }
  })

  return NextResponse.json(epic)
}
