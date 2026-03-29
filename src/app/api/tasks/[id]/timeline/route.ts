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

  const [comments, activity] = await Promise.all([
    prisma.comment.findMany({
      where: { taskId },
      include: { user: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.activityLog.findMany({
      where: { taskId },
      include: { user: true },
      orderBy: { createdAt: "desc" }
    })
  ])

  // Combine and sort by createdAt
  const timeline = [...comments.map(c => ({ ...c, kind: 'comment' })), ...activity.map(a => ({ ...a, kind: 'activity' }))]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return NextResponse.json(timeline)
}
