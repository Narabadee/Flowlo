import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"
import { isMember } from "@/lib/permissions"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { name, wipLimit, order } = await req.json()

  const column = await prisma.column.findUnique({
    where: { id },
    include: { project: true },
  })

  if (!column) {
    return NextResponse.json({ error: "Column not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, column.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const updated = await prisma.column.update({
    where: { id },
    data: { name, wipLimit, order },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const column = await prisma.column.findUnique({
    where: { id },
    include: { project: true },
  })

  if (!column) {
    return NextResponse.json({ error: "Column not found" }, { status: 404 })
  }

  if (!(await isMember(session.user.id, column.project.workspaceId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await prisma.column.delete({
    where: { id },
  })

  return NextResponse.json({ success: true })
}
