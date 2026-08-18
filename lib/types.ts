// Phase 2 data model.
//
// NOTE: Phase 1 (public /self-assessment and /supervisor-assessment forms with
// real database storage) does not exist yet in this repository. These types and
// the in-memory store in `lib/store.ts` mirror the shape Phase 1's database is
// expected to produce, so Phase 2 (HR/Admin) can be swapped over to a real
// database (Neon + Drizzle) later without changing the UI layer.

export type EntityStatus = "active" | "inactive"

export type AppraisalPeriodStatus = "draft" | "open" | "closed"

export type AssessmentType = "self" | "supervisor"

export type AssessmentStatus = "not_started" | "self_completed" | "supervisor_completed" | "both_completed"

export interface Department {
  id: string
  name: string
  code: string
  description: string
  status: EntityStatus
  createdAt: string
}

export interface Supervisor {
  id: string
  name: string
  designation: string
  email: string
  departmentId: string
  status: EntityStatus
  createdAt: string
}

export interface Employee {
  id: string
  employeeNumber: string
  name: string
  designation: string
  email: string
  departmentId: string
  supervisorId: string | null
  status: EntityStatus
  dateJoined: string
  createdAt: string
}

export interface AppraisalPeriod {
  id: string
  name: string
  startDate: string
  endDate: string
  status: AppraisalPeriodStatus
  createdAt: string
}

// The GBoS 10 performance criteria, each rated 2-5.
export const PERFORMANCE_CRITERIA: { id: string; name: string; description: string }[] = [
  { id: "c1", name: "Quality of Work", description: "Accuracy, thoroughness, and standard of work produced." },
  { id: "c2", name: "Quantity of Work", description: "Volume of work completed within expected timeframes." },
  { id: "c3", name: "Job Knowledge", description: "Understanding of duties, procedures, and technical requirements." },
  { id: "c4", name: "Reliability & Dependability", description: "Consistency in meeting commitments and deadlines." },
  { id: "c5", name: "Initiative", description: "Proactive problem-solving and willingness to take on responsibility." },
  { id: "c6", name: "Communication Skills", description: "Clarity and effectiveness in written and verbal communication." },
  { id: "c7", name: "Teamwork & Cooperation", description: "Collaboration with colleagues and contribution to team goals." },
  { id: "c8", name: "Punctuality & Attendance", description: "Adherence to work schedule and attendance record." },
  { id: "c9", name: "Adherence to Policies", description: "Compliance with organizational rules, ethics, and procedures." },
  { id: "c10", name: "Overall Professionalism", description: "Conduct, attitude, and professional demeanor at work." },
]

export const MIN_RATING = 2
export const MAX_RATING = 5
export const MAX_SCORE = PERFORMANCE_CRITERIA.length * MAX_RATING

export interface Assessment {
  id: string
  employeeId: string
  appraisalPeriodId: string
  type: AssessmentType
  criteriaRatings: Record<string, number> // criterion id -> rating (2-5)
  totalScore: number
  percentage: number
  // Self-assessment only fields
  majorAchievements?: string
  constraints?: string
  // Supervisor-assessment only fields
  supervisorComments?: string
  recommendations?: string
  submittedAt: string
}

export interface EmployeeWithRelations extends Employee {
  department: Department | null
  supervisor: Supervisor | null
}

export const STATUS_LABELS: Record<AssessmentStatus, string> = {
  not_started: "Not Started",
  self_completed: "Self Assessment Completed",
  supervisor_completed: "Supervisor Assessment Completed",
  both_completed: "Both Completed",
}
