import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

// GET /api/projects — list all projects for the authenticated user's workspaces
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all workspaces the user is a member of
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: session.user.id },
      select: { workspaceId: true },
    })

    if (memberships.length === 0 && session.user.id === "cl-admin-123") {
      return NextResponse.json([])
    }

    const workspaceIds = memberships.map((m) => m.workspaceId)

    const projects = await prisma.project.findMany({
      where: { workspaceId: { in: workspaceIds } },
      include: {
        workspace: { select: { id: true, name: true, slug: true } },
        _count: {
          select: { tasks: true, columns: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    })

    return NextResponse.json(projects)
  } catch (error) {
    console.error("GET /api/projects error:", error)
    return NextResponse.json({ error: "Internal Server Error", details: String(error) }, { status: 500 })
  }
}

// POST /api/projects — create a new project
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, description, type, workspaceId } = await req.json()
    if (!name || !workspaceId) {
      return NextResponse.json({ error: "Name and workspaceId are required" }, { status: 400 })
    }

    // Verify user is a member of the workspace
    const membership = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId: session.user.id } },
    })

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        type: type || "KANBAN",
        workspaceId,
      },
    })

    // Auto-create default columns based on type
    const defaultColumns = type === "SCRUM"
      ? ["Backlog", "In Progress", "Review", "Done"]
      : ["To Do", "In Progress", "Review", "Done"]

    await prisma.column.createMany({
      data: defaultColumns.map((colName, idx) => ({
        name: colName,
        order: (idx + 1) * 1000,
        projectId: project.id,
      })),
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error("POST /api/projects error:", error)
    return NextResponse.json({ error: "Internal Server Error", details: String(error) }, { status: 500 })
  }
}
