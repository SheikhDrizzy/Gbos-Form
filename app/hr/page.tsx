import {
  UsersIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  UserCheckIcon,
  ClockIcon,
  TrendingUpIcon,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { dashboardStats, recentSubmissions, type AssessmentFilters } from "@/lib/derived"
import { listDepartments, listSupervisors, listAppraisalPeriods } from "@/lib/store"
import { FiltersBar } from "@/components/hr/filters-bar"
import { AssessmentStatusBadge } from "@/components/hr/status-badge"
import type { AssessmentStatus } from "@/lib/types"

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-4 pt-6">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">{label}</span>
          <span className="font-heading text-2xl font-semibold text-foreground">{value}</span>
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="size-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  )
}

export default async function HrDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; supervisor?: string; period?: string; status?: string; q?: string }>
}) {
  const sp = await searchParams
  const filters: AssessmentFilters = {
    departmentId: sp.department,
    supervisorId: sp.supervisor,
    periodId: sp.period,
    status: sp.status as AssessmentStatus | undefined,
    employeeQuery: sp.q,
  }

  const stats = dashboardStats(filters)
  const submissions = recentSubmissions(10, filters)
  const departments = listDepartments()
  const supervisors = listSupervisors()
  const periods = listAppraisalPeriods()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of the appraisal process across GBoS.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Employees" value={stats.totalEmployees} icon={UsersIcon} />
        <StatCard label="Total Assessments" value={stats.totalAssessments} icon={ClipboardListIcon} />
        <StatCard label="Self Assessments" value={stats.selfCompleted} icon={ClipboardCheckIcon} />
        <StatCard label="Supervisor Assessments" value={stats.supervisorCompleted} icon={UserCheckIcon} />
        <StatCard label="Pending Assessments" value={stats.pendingAssessments} icon={ClockIcon} />
        <StatCard label="Completion Rate" value={`${stats.completionRate}%`} icon={TrendingUpIcon} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Submissions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <FiltersBar
            departments={departments.map((d) => ({ value: d.id, label: d.name }))}
            supervisors={supervisors.map((s) => ({ value: s.id, label: s.name }))}
            periods={periods.map((p) => ({ value: p.id, label: p.name }))}
            showStatus
          />

          {submissions.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ClipboardListIcon />
                </EmptyMedia>
                <EmptyTitle>No submissions found</EmptyTitle>
                <EmptyDescription>Try adjusting your filters, or check back once employees submit assessments.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Assessment Type</TableHead>
                    <TableHead>Appraisal Period</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Submission Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.employeeName}</TableCell>
                      <TableCell className="text-muted-foreground">{row.departmentName}</TableCell>
                      <TableCell className="capitalize">{row.type}</TableCell>
                      <TableCell className="text-muted-foreground">{row.periodName}</TableCell>
                      <TableCell>
                        {row.score} <span className="text-muted-foreground">({row.percentage}%)</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{row.submittedAt}</TableCell>
                      <TableCell>
                        <AssessmentStatusBadge status={row.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
