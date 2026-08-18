import "server-only"
import type { AssessmentStatus, EmployeeWithRelations } from "@/lib/types"
import {
  listAppraisalPeriods,
  listAssessments,
  listDepartments,
  listEmployees,
  listSupervisors,
  getDepartment,
  getSupervisor,
} from "@/lib/store"

export function withRelations(): EmployeeWithRelations[] {
  return listEmployees().map((e) => ({
    ...e,
    department: getDepartment(e.departmentId) || null,
    supervisor: e.supervisorId ? getSupervisor(e.supervisorId) || null : null,
  }))
}

export function assessmentStatusFor(employeeId: string, appraisalPeriodId: string): AssessmentStatus {
  const assessments = listAssessments().filter(
    (a) => a.employeeId === employeeId && a.appraisalPeriodId === appraisalPeriodId,
  )
  const hasSelf = assessments.some((a) => a.type === "self")
  const hasSupervisor = assessments.some((a) => a.type === "supervisor")
  if (hasSelf && hasSupervisor) return "both_completed"
  if (hasSelf) return "self_completed"
  if (hasSupervisor) return "supervisor_completed"
  return "not_started"
}

export const STATUS_LABELS: Record<AssessmentStatus, string> = {
  not_started: "Not Started",
  self_completed: "Self Assessment Completed",
  supervisor_completed: "Supervisor Assessment Completed",
  both_completed: "Both Completed",
}

export interface DashboardStats {
  totalEmployees: number
  totalAssessments: number
  selfCompleted: number
  supervisorCompleted: number
  pendingAssessments: number
  completionRate: number
}

export interface AssessmentFilters {
  departmentId?: string
  supervisorId?: string
  periodId?: string
  status?: AssessmentStatus
  employeeQuery?: string
}

function matchesFilters(
  emp: EmployeeWithRelations,
  periodId: string,
  status: AssessmentStatus,
  filters?: AssessmentFilters,
) {
  if (!filters) return true
  if (filters.departmentId && emp.departmentId !== filters.departmentId) return false
  if (filters.supervisorId && emp.supervisorId !== filters.supervisorId) return false
  if (filters.periodId && periodId !== filters.periodId) return false
  if (filters.status && status !== filters.status) return false
  if (filters.employeeQuery) {
    const q = filters.employeeQuery.toLowerCase()
    if (!emp.name.toLowerCase().includes(q) && !emp.employeeNumber.toLowerCase().includes(q)) return false
  }
  return true
}

export function dashboardStats(filters?: AssessmentFilters): DashboardStats {
  const employees = withRelations().filter((e) => e.status === "active")
  const periods = listAppraisalPeriods()
  const trackedPeriods = periods.filter((p) => p.status !== "draft" && (!filters?.periodId || p.id === filters.periodId))
  const assessments = listAssessments().filter((a) => {
    const emp = employees.find((e) => e.id === a.employeeId)
    if (!emp) return false
    const status = assessmentStatusFor(a.employeeId, a.appraisalPeriodId)
    return matchesFilters(emp, a.appraisalPeriodId, status, filters)
  })

  const filteredEmployees = employees.filter((e) =>
    matchesFilters(e, filters?.periodId || "", "not_started", { ...filters, periodId: undefined, status: undefined }),
  )

  const selfCompleted = assessments.filter((a) => a.type === "self").length
  const supervisorCompleted = assessments.filter((a) => a.type === "supervisor").length

  const expected = filteredEmployees.length * trackedPeriods.length * 2
  const actual = assessments.length
  const pending = Math.max(expected - actual, 0)
  const completionRate = expected > 0 ? Math.round((actual / expected) * 1000) / 10 : 0

  return {
    totalEmployees: filteredEmployees.length,
    totalAssessments: assessments.length,
    selfCompleted,
    supervisorCompleted,
    pendingAssessments: pending,
    completionRate,
  }
}

export interface SubmissionRow {
  id: string
  employeeName: string
  employeeId: string
  departmentName: string
  type: "self" | "supervisor"
  periodName: string
  periodId: string
  score: number
  percentage: number
  submittedAt: string
  status: AssessmentStatus
}

export function recentSubmissions(limit = 10, filters?: AssessmentFilters): SubmissionRow[] {
  const employees = withRelations()
  const periods = listAppraisalPeriods()
  const assessments = listAssessments()

  const rows = assessments
    .map((a) => {
      const emp = employees.find((e) => e.id === a.employeeId)
      const period = periods.find((p) => p.id === a.appraisalPeriodId)
      const status = assessmentStatusFor(a.employeeId, a.appraisalPeriodId)
      return {
        id: a.id,
        employeeName: emp?.name || "Unknown",
        employeeId: a.employeeId,
        departmentName: emp?.department?.name || "-",
        type: a.type,
        periodName: period?.name || "-",
        periodId: a.appraisalPeriodId,
        score: a.totalScore,
        percentage: a.percentage,
        submittedAt: a.submittedAt,
        status,
        _emp: emp,
      }
    })
    .filter((row) => (row._emp ? matchesFilters(row._emp, row.periodId, row.status, filters) : false))
    .map(({ _emp, ...row }) => row)

  return rows.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, limit)
}

export interface AssessmentRow {
  employeeId: string
  employeeName: string
  employeeNumber: string
  departmentName: string
  departmentId: string
  supervisorName: string
  supervisorId: string | null
  periodId: string
  periodName: string
  status: AssessmentStatus
  selfScore: number | null
  selfPercentage: number | null
  supervisorScore: number | null
  supervisorPercentage: number | null
  selfSubmittedAt: string | null
  supervisorSubmittedAt: string | null
}

export function assessmentMatrix(filters?: AssessmentFilters): AssessmentRow[] {
  const employees = withRelations()
  const periods = listAppraisalPeriods().filter((p) => p.status !== "draft")
  const assessments = listAssessments()

  const rows: AssessmentRow[] = []

  for (const emp of employees) {
    for (const period of periods) {
      const self = assessments.find((a) => a.employeeId === emp.id && a.appraisalPeriodId === period.id && a.type === "self")
      const supervisor = assessments.find(
        (a) => a.employeeId === emp.id && a.appraisalPeriodId === period.id && a.type === "supervisor",
      )
      if (!self && !supervisor) continue // don't clutter with fully-untouched pairs beyond open periods

      const status = assessmentStatusFor(emp.id, period.id)
      if (!matchesFilters(emp, period.id, status, filters)) continue

      rows.push({
        employeeId: emp.id,
        employeeName: emp.name,
        employeeNumber: emp.employeeNumber,
        departmentName: emp.department?.name || "-",
        departmentId: emp.departmentId,
        supervisorName: emp.supervisor?.name || "Unassigned",
        supervisorId: emp.supervisorId,
        periodId: period.id,
        periodName: period.name,
        status,
        selfScore: self?.totalScore ?? null,
        selfPercentage: self?.percentage ?? null,
        supervisorScore: supervisor?.totalScore ?? null,
        supervisorPercentage: supervisor?.percentage ?? null,
        selfSubmittedAt: self?.submittedAt ?? null,
        supervisorSubmittedAt: supervisor?.submittedAt ?? null,
      })
    }
  }

  return rows.sort((a, b) => (b.selfSubmittedAt || b.supervisorSubmittedAt || "").localeCompare(a.selfSubmittedAt || a.supervisorSubmittedAt || ""))
}
