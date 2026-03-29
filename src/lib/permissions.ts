import prisma from "@/lib/prisma"
import { Role } from "@/lib/constants"

export async function hasWorkspaceRole(userId: string, workspaceId: string, allowedRoles: Role[]) {
  const member = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
  })

  if (!member) return false
  return allowedRoles.includes(member.role)
}

export async function isAdmin(userId: string, workspaceId: string) {
  return hasWorkspaceRole(userId, workspaceId, [Role.ADMIN])
}

export async function isMember(userId: string, workspaceId: string) {
  return hasWorkspaceRole(userId, workspaceId, [Role.ADMIN, Role.MEMBER])
}

export async function canView(userId: string, workspaceId: string) {
  return hasWorkspaceRole(userId, workspaceId, [Role.ADMIN, Role.MEMBER, Role.VIEWER])
}
