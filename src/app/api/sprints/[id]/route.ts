import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"
import { SprintStatus } from "@/lib/constants"

export async function PATCH(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const sprintId = params.id
  const sprint = await prisma.sprint.findUnique({
    where: { id: sprintId },
    include: { project: true }
  })

  if (!sprint) {
    return NextResponse.json({ error: "Sprint not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, sprint.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const { status, name, startDate, endDate } = await req.json()
  
  // Logic for Completing a Sprint: Move incomplete tasks to next sprint or backlog
  if (status === SprintStatus.COMPLETED && sprint.status !== SprintStatus.COMPLETED) {
    // 1. Mark sprint as completed
    await prisma.sprint.update({
      where: { id: sprintId },
      data: { status: SprintStatus.COMPLETED }
    })

    // 2. Find incomplete tasks (not in "Done" column)
    // For simplicity, we assume the last column is "Done" OR any column with 'done' in name
    const doneColumn = await prisma.column.findFirst({
        where: { 
            projectId: sprint.projectId,
            name: { contains: "Done", mode: "insensitive" }
        }
    })

    if (doneColumn) {
        // Move tasks from this sprint that are NOT in doneColumn back to backlog
        await prisma.task.updateMany({
            where: {
                sprintId,
                columnId: { not: doneColumn.id }
            },
            data: {
                sprintId: null
            }
        })
    }

    return NextResponse.json({ message: "Sprint completed and incomplete tasks moved to backlog" })
  }

  const updatedSprint = await prisma.sprint.update({
    where: { id: sprintId },
    data: {
      name,
      status: status as SprintStatus,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    },
  })

  return NextResponse.json(updatedSprint)
}

export async function DELETE(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const sprintId = params.id
  const sprint = await prisma.sprint.findUnique({
    where: { id: sprintId },
    include: { project: true }
  })

  if (!sprint) {
    return NextResponse.json({ error: "Sprint not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, sprint.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.sprint.delete({
    where: { id: sprintId }
  })

  return NextResponse.json({ success: true })
}
