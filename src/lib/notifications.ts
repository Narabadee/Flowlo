import { prisma } from "./prisma"
import { NotificationType } from "@/lib/constants"
import { sendNotificationEmail } from "./email"

export { NotificationType }

export async function createNotification({
  userId,
  type,
  title,
  message,
  link,
}: {
  userId: string
  type: NotificationType
  title: string
  message: string
  link?: string
}) {
  try {
    const [notification, user] = await Promise.all([
      prisma.notification.create({
        data: {
          userId,
          type,
          title,
          message,
          link,
        },
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { email: true }
      })
    ])

    // Send email in background (don't await to keep API fast)
    if (user?.email) {
      sendNotificationEmail(user.email, title, message).catch(console.error)
    }

    return notification
  } catch (error) {
    console.error("Failed to create notification:", error)
    return null
  }
}

/**
 * Utility to notify multiple assignees about a task change
 */
export async function notifyAssignees(taskId: string, type: NotificationType, title: string, message: string, excludeUserId?: string) {
  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { 
        assignees: {
          include: {
            user: { select: { id: true, email: true } }
          }
        } 
      }
    })

    if (!task) return

    const recipients = task.assignees
      .filter(a => a.userId !== excludeUserId)

    if (recipients.length === 0) return

    const notifications = recipients.map(a => ({
        userId: a.userId,
        type,
        title,
        message,
        link: `/projects/${task.projectId}?task=${taskId}`
    }))

    const result = await (prisma as any).notification.createMany({
      data: notifications
    })

    // Send emails
    recipients.forEach(r => {
      if (r.user?.email) {
        sendNotificationEmail(r.user.email, title, message).catch(console.error)
      }
    })

    return result
  } catch (error) {
    console.error("Failed to notify assignees:", error)
  }
}
