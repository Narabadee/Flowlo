/**
 * SQLite doesn't support native Enums, so we define them here as constants
 * to maintain type safety and consistency across the app.
 */

export const Role = {
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
  VIEWER: "VIEWER",
} as const

export type Role = (typeof Role)[keyof typeof Role]

export const ProjectType = {
  KANBAN: "KANBAN",
  SCRUM: "SCRUM",
} as const

export type ProjectType = (typeof ProjectType)[keyof typeof ProjectType]

export const SprintStatus = {
  PLANNED: "PLANNED",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
} as const

export type SprintStatus = (typeof SprintStatus)[keyof typeof SprintStatus]

export const IssueType = {
  TASK: "TASK",
  BUG: "BUG",
  STORY: "STORY",
  SUBTASK: "SUBTASK",
} as const

export type IssueType = (typeof IssueType)[keyof typeof IssueType]

export const StatusCategory = {
  TO_DO: "TO_DO",
  IN_PROGRESS: "IN_PROGRESS",
  DONE: "DONE",
} as const

export type StatusCategory = (typeof StatusCategory)[keyof typeof StatusCategory]

export const Priority = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
} as const

export type Priority = (typeof Priority)[keyof typeof Priority]

export const NotificationType = {
  ASSIGNED: "ASSIGNED",
  MENTIONED: "MENTIONED",
  DUE_SOON: "DUE_SOON",
  PROJECT_INVITE: "PROJECT_INVITE",
  TASK_DONE: "TASK_DONE",
} as const

export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType]
