import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import prisma from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    })
    
    return NextResponse.json(notifications)
  } catch (error) {
    console.error("GET /api/notifications error:", error)
    return NextResponse.json([], { status: 200 }) // Return empty array on error for safety
  }
}

export async function PATCH(req: Request) {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { id, read } = await req.json()
        
        if (id) {
            const notification = await prisma.notification.update({
                where: { 
                    id,
                    userId: session.user.id
                },
                data: { read }
            })
            return NextResponse.json(notification)
        } else {
            // Mark all as read
            await prisma.notification.updateMany({
                where: { 
                    userId: session.user.id,
                    read: false
                },
                data: { read: true }
            })
            return NextResponse.json({ success: true })
        }
    } catch (error) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 })
    }
}

export async function DELETE() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        await prisma.notification.deleteMany({
            where: { userId: session.user.id }
        })
        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: "Clear failed" }, { status: 500 })
    }
}
