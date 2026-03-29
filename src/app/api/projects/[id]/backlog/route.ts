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

  // Backlog tasks are those not currently in any sprint
  const backlogTasks = await prisma.task.findMany({
    where: { 
        projectId,
        sprintId: null
    },
    orderBy: {
        order: "asc"
    },
    include: {
        assignees: true,
    }
  })

  return NextResponse.json(backlogTasks)
}
