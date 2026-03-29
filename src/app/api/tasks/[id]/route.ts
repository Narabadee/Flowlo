import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"
import { Priority, NotificationType } from "@/lib/constants"
import { createNotification, notifyAssignees } from "@/lib/notifications"

export async function PATCH(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const taskId = params.id
  const { title, description, priority, columnId, storyPoints, type, epicId, startDate, endDate } = await req.json()

  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
    include: { project: true, column: true }
  })

  if (!existingTask) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, existingTask.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Tracking changes for activity log
  const changes: any[] = []

  if (columnId && columnId !== existingTask.columnId) {
    const newColumn = await prisma.column.findUnique({ where: { id: columnId } })
    changes.push({
      type: "STATUS_CHANGE",
      description: `moved from **${existingTask.column.name}** to **${newColumn?.name || 'Unknown'}**`
    })

    // --- Notification Logic: Task moved to Done ---
    if (newColumn?.name?.toLowerCase() === 'done') {
        // Notify the creator
        if (existingTask.creatorId !== session.user.id) {
            await createNotification({
                userId: existingTask.creatorId,
                type: NotificationType.TASK_DONE,
                title: "Task Completed",
                message: `Your task **${existingTask.title}** has been marked as Done by **${session.user.name || 'someone'}**`,
                link: `/projects/${existingTask.project.id}?task=${taskId}`
            })
        }
        
        // Also notify assignees (utility handles self-exclusion)
        await notifyAssignees(taskId, NotificationType.TASK_DONE, "Task Completed", `Task **${existingTask.title}** is now Done`, session.user.id)
    }
  }

  if (priority && priority !== existingTask.priority) {
    changes.push({
      type: "PRIORITY_CHANGE",
      description: `changed priority from **${existingTask.priority}** to **${priority}**`
    })
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      title,
      description,
      priority: (priority as Priority),
      columnId,
      storyPoints: storyPoints ? parseInt(storyPoints) : undefined,
      type,
      epicId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    },
  })

  // Create activity logs for changes
  if (changes.length > 0) {
    await prisma.activityLog.createMany({
      data: changes.map(change => ({
        ...change,
        taskId,
        userId: session.user.id,
      }))
    })
  }

  return NextResponse.json(task)
}

export async function DELETE(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = await paramsPromise
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const taskId = params.id
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { project: true }
  })

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, task.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.task.delete({
    where: { id: taskId },
  })

  return NextResponse.json({ success: true })
}
