import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"
import { createNotification } from "@/lib/notifications"
import { NotificationType } from "@/lib/constants"

export async function POST(req: Request, { params: paramsPromise }: { params: Promise<{ id: string }> }) {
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

  const { content } = await req.json()
  if (!content) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 })
  }

  if (!(await isMember(session.user.id, task.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      taskId,
      userId: session.user.id,
    },
    include: {
      user: true
    }
  })

  // --- Notification Logic ---
  // Find all @mentions in the content
  const mentionRegex = /@([\w\s]+?)(?=\s|$)/g
  const matches = [...content.matchAll(mentionRegex)]
  const mentionedNames = matches.map(m => m[1].trim())

  if (mentionedNames.length > 0) {
    // Find matching users in this workspace
    const workspaceMembers = await prisma.workspaceMember.findMany({
      where: { 
        workspaceId: task.project.workspaceId,
        user: { name: { in: mentionedNames, mode: 'insensitive' } }
      },
      select: { userId: true, user: { select: { name: true } } }
    })

    for (const member of workspaceMembers) {
        if (member.userId === session.user.id) continue // Don't notify self
        
        await createNotification({
            userId: member.userId,
            type: NotificationType.MENTIONED,
            title: "Mentioned in comment",
            message: `${session.user.name || 'Someone'} mentioned you in a comment on **${task.title}**`,
            link: `/projects/${task.project.id}?task=${task.id}`
        })
    }
  }

  return NextResponse.json(comment)
}
