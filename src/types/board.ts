import { Task, Column, Sprint, TaskAssignment, Epic, User } from "@prisma/client"
import { Priority, IssueType, StatusCategory } from "@/lib/constants"

export type TaskWithAssignees = Task & {
  assignees: (TaskAssignment & { user: User })[]
  epic?: Epic | null
}

export type ColumnWithTasks = Column & {
  tasks: TaskWithAssignees[]
}

export type SprintWithTasks = Sprint & {
  tasks: TaskWithAssignees[]
  _count?: { tasks: number }
}

export type EpicWithTasks = Epic & {
  tasks: TaskWithAssignees[]
  _count?: { tasks: number }
}

export type BoardData = ColumnWithTasks[]
