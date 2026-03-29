import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"
import { Priority } from "@/lib/constants"

export async function GET(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const projectId = params.id

  // Check if project exists and user has access
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  })

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const tasks = await prisma.task.findMany({
    where: { projectId },
    include: {
      assignees: true,
    },
    orderBy: {
      order: "asc",
    },
  })

  return NextResponse.json(tasks)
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

  const { title, description, priority, columnId, type, epicId, storyPoints, startDate, endDate } = await req.json()
  
  if (!title || !columnId) {
    return NextResponse.json({ error: "Title and Column ID are required" }, { status: 400 })
  }

  // Get the highest order in the column to place it at the end
  const lastTask = await prisma.task.findFirst({
    where: { columnId },
    orderBy: { order: "desc" },
  })

  const order = (lastTask?.order || 0) + 1000

  // Task Key logic
  const taskCount = await prisma.task.count({ where: { projectId } })
  const projectKey = project.key || project.name.split(" ").map(n => n[0]).join("").slice(0, 3).toUpperCase()
  const key = `${projectKey}-${taskCount + 1}`

  const task = await prisma.task.create({
    data: {
      key,
      title,
      description,
      type: type || "TASK",
      priority: priority || "MEDIUM",
      order,
      columnId,
      projectId,
      epicId,
      storyPoints: storyPoints ? parseInt(storyPoints) : null,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      creatorId: session.user.id,
    },
    include: {
      assignees: true,
    },
  })

  return NextResponse.json(task)
}
