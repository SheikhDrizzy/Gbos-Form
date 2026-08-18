import "server-only"
import type {
  AppraisalPeriod,
  Assessment,
  Department,
  Employee,
  Supervisor,
} from "@/lib/types"
import { MAX_SCORE, PERFORMANCE_CRITERIA } from "@/lib/types"

// In-memory mock data store standing in for Phase 1's real database.
// Kept on `globalThis` so it survives Next.js dev server HMR module reloads.

interface Store {
  departments: Department[]
  supervisors: Supervisor[]
  employees: Employee[]
  appraisalPeriods: AppraisalPeriod[]
  assessments: Assessment[]
}

declare global {
  // eslint-disable-next-line no-var
  var __gbosStore: Store | undefined
}

function id(prefix: string, n: number) {
  return `${prefix}_${n}`
}

function ratingsFor(seed: number): Record<string, number> {
  const ratings: Record<string, number> = {}
  PERFORMANCE_CRITERIA.forEach((c, i) => {
    const val = 2 + ((seed + i) % 4) // 2-5
    ratings[c.id] = val
  })
  return ratings
}

function scoreOf(ratings: Record<string, number>) {
  const total = Object.values(ratings).reduce((a, b) => a + b, 0)
  const percentage = Math.round((total / MAX_SCORE) * 1000) / 10
  return { total, percentage }
}

function seed(): Store {
  const departments: Department[] = [
    { id: id("dep", 1), name: "Finance & Administration", code: "FIN", description: "Budgeting, accounts, and administrative support.", status: "active", createdAt: "2024-01-10" },
    { id: id("dep", 2), name: "Statistics & Research", code: "STAT", description: "Data collection, survey design, and analysis.", status: "active", createdAt: "2024-01-10" },
    { id: id("dep", 3), name: "Information Technology", code: "ICT", description: "Systems, infrastructure, and digital services.", status: "active", createdAt: "2024-01-12" },
    { id: id("dep", 4), name: "Human Resources", code: "HR", description: "Recruitment, welfare, and staff development.", status: "active", createdAt: "2024-01-12" },
    { id: id("dep", 5), name: "Publications & Dissemination", code: "PUB", description: "Report writing and public communications.", status: "inactive", createdAt: "2024-02-01" },
  ]

  const supervisors: Supervisor[] = [
    { id: id("sup", 1), name: "Aminata Sowe", designation: "Deputy Director, Finance", email: "a.sowe@gbos.gov", departmentId: id("dep", 1), status: "active", createdAt: "2024-01-15" },
    { id: id("sup", 2), name: "Momodou Ceesay", designation: "Head of Statistics", email: "m.ceesay@gbos.gov", departmentId: id("dep", 2), status: "active", createdAt: "2024-01-15" },
    { id: id("sup", 3), name: "Fatoumata Jallow", designation: "ICT Manager", email: "f.jallow@gbos.gov", departmentId: id("dep", 3), status: "active", createdAt: "2024-01-16" },
    { id: id("sup", 4), name: "Lamin Darboe", designation: "HR Manager", email: "l.darboe@gbos.gov", departmentId: id("dep", 4), status: "active", createdAt: "2024-01-16" },
    { id: id("sup", 5), name: "Isatou Bah", designation: "Senior Statistician", email: "i.bah@gbos.gov", departmentId: id("dep", 2), status: "active", createdAt: "2024-02-05" },
  ]

  const employeeSeeds: [string, string, string, string, number][] = [
    ["Ousman Kah", "Accounts Officer", id("dep", 1), id("sup", 1), 1],
    ["Binta Camara", "Budget Analyst", id("dep", 1), id("sup", 1), 2],
    ["Sulayman Jatta", "Research Officer", id("dep", 2), id("sup", 2), 3],
    ["Mariama Touray", "Field Statistician", id("dep", 2), id("sup", 5), 4],
    ["Ebrima Sanneh", "Data Analyst", id("dep", 2), id("sup", 2), 5],
    ["Njie Fatty", "Systems Administrator", id("dep", 3), id("sup", 3), 6],
    ["Awa Njie", "Network Engineer", id("dep", 3), id("sup", 3), 7],
    ["Yusupha Barrow", "HR Officer", id("dep", 4), id("sup", 4), 8],
    ["Haddy Jobe", "Recruitment Officer", id("dep", 4), id("sup", 4), 9],
    ["Abdoulie Sidibeh", "Publications Officer", id("dep", 5), null as unknown as string, 10],
    ["Sarjo Bojang", "Survey Coordinator", id("dep", 2), id("sup", 5), 11],
    ["Modou Lamin Jaiteh", "IT Support Specialist", id("dep", 3), id("sup", 3), 12],
  ]

  const employees: Employee[] = employeeSeeds.map(([name, designation, departmentId, supervisorId, n], i) => ({
    id: id("emp", n),
    employeeNumber: `GBOS-${String(1000 + n)}`,
    name,
    designation,
    email: `${name.split(" ")[0].toLowerCase()}.${name.split(" ").slice(-1)[0].toLowerCase()}@gbos.gov`,
    departmentId,
    supervisorId: supervisorId || null,
    status: i === employeeSeeds.length - 1 ? "inactive" : "active",
    dateJoined: `202${2 + (n % 3)}-0${1 + (n % 9)}-1${n % 9}`,
    createdAt: "2024-01-20",
  }))

  const appraisalPeriods: AppraisalPeriod[] = [
    { id: id("per", 1), name: "H1 2024 Appraisal", startDate: "2024-01-01", endDate: "2024-06-30", status: "closed", createdAt: "2023-12-15" },
    { id: id("per", 2), name: "H2 2024 Appraisal", startDate: "2024-07-01", endDate: "2024-12-31", status: "open", createdAt: "2024-06-20" },
    { id: id("per", 3), name: "H1 2025 Appraisal", startDate: "2025-01-01", endDate: "2025-06-30", status: "draft", createdAt: "2024-12-10" },
  ]

  const assessments: Assessment[] = []
  let counter = 0

  employees.forEach((emp, idx) => {
    // H1 2024 (closed period): most employees have both self + supervisor done
    if (idx % 5 !== 4) {
      counter++
      const selfRatings = ratingsFor(counter)
      const { total: st, percentage: sp } = scoreOf(selfRatings)
      assessments.push({
        id: id("asm", counter),
        employeeId: emp.id,
        appraisalPeriodId: id("per", 1),
        type: "self",
        criteriaRatings: selfRatings,
        totalScore: st,
        percentage: sp,
        majorAchievements: "Completed all assigned survey targets ahead of schedule and mentored two new team members.",
        constraints: "Limited access to updated field equipment slowed some data collection tasks.",
        submittedAt: "2024-06-25",
      })
      if (idx % 4 !== 3) {
        counter++
        const supRatings = ratingsFor(counter + 2)
        const { total: spt, percentage: spp } = scoreOf(supRatings)
        assessments.push({
          id: id("asm", counter),
          employeeId: emp.id,
          appraisalPeriodId: id("per", 1),
          type: "supervisor",
          criteriaRatings: supRatings,
          totalScore: spt,
          percentage: spp,
          supervisorComments: "Consistently reliable and demonstrates strong initiative on assigned tasks.",
          recommendations: "Recommend for advanced statistical training in the next fiscal year.",
          submittedAt: "2024-06-28",
        })
      }
    }
  })

  // H2 2024 (open period): partial submissions
  employees.forEach((emp, idx) => {
    if (idx % 3 === 0) {
      counter++
      const selfRatings = ratingsFor(counter + 1)
      const { total: st, percentage: sp } = scoreOf(selfRatings)
      assessments.push({
        id: id("asm", counter),
        employeeId: emp.id,
        appraisalPeriodId: id("per", 2),
        type: "self",
        criteriaRatings: selfRatings,
        totalScore: st,
        percentage: sp,
        majorAchievements: "Led the digitization of the department's reporting workflow.",
        constraints: "Occasional delays due to shared departmental resources.",
        submittedAt: "2024-11-05",
      })
      if (idx % 6 === 0) {
        counter++
        const supRatings = ratingsFor(counter + 3)
        const { total: spt, percentage: spp } = scoreOf(supRatings)
        assessments.push({
          id: id("asm", counter),
          employeeId: emp.id,
          appraisalPeriodId: id("per", 2),
          type: "supervisor",
          criteriaRatings: supRatings,
          totalScore: spt,
          percentage: spp,
          supervisorComments: "Shows strong ownership of departmental projects and works well under pressure.",
          recommendations: "Consider for a team lead role in the upcoming restructuring.",
          submittedAt: "2024-11-10",
        })
      }
    }
  })

  return { departments, supervisors, employees, appraisalPeriods, assessments }
}

function getStore(): Store {
  if (!globalThis.__gbosStore) {
    globalThis.__gbosStore = seed()
  }
  return globalThis.__gbosStore
}

function nextId(prefix: string, list: { id: string }[]) {
  let max = 0
  for (const item of list) {
    const n = Number(item.id.split("_")[1])
    if (!Number.isNaN(n) && n > max) max = n
  }
  return `${prefix}_${max + 1}`
}

// ---------- Departments ----------
export function listDepartments(): Department[] {
  return [...getStore().departments].sort((a, b) => a.name.localeCompare(b.name))
}

export function getDepartment(id: string): Department | undefined {
  return getStore().departments.find((d) => d.id === id)
}

export function createDepartment(input: Omit<Department, "id" | "createdAt">): Department {
  const store = getStore()
  const dept: Department = { ...input, id: nextId("dep", store.departments), createdAt: new Date().toISOString().slice(0, 10) }
  store.departments.push(dept)
  return dept
}

export function updateDepartment(id: string, input: Partial<Omit<Department, "id" | "createdAt">>): Department | undefined {
  const store = getStore()
  const dept = store.departments.find((d) => d.id === id)
  if (!dept) return undefined
  Object.assign(dept, input)
  return dept
}

// ---------- Supervisors ----------
export function listSupervisors(): Supervisor[] {
  return [...getStore().supervisors].sort((a, b) => a.name.localeCompare(b.name))
}

export function getSupervisor(id: string): Supervisor | undefined {
  return getStore().supervisors.find((s) => s.id === id)
}

export function createSupervisor(input: Omit<Supervisor, "id" | "createdAt">): Supervisor {
  const store = getStore()
  const sup: Supervisor = { ...input, id: nextId("sup", store.supervisors), createdAt: new Date().toISOString().slice(0, 10) }
  store.supervisors.push(sup)
  return sup
}

export function updateSupervisor(id: string, input: Partial<Omit<Supervisor, "id" | "createdAt">>): Supervisor | undefined {
  const store = getStore()
  const sup = store.supervisors.find((s) => s.id === id)
  if (!sup) return undefined
  Object.assign(sup, input)
  return sup
}

export function employeesOfSupervisor(supervisorId: string): Employee[] {
  return getStore().employees.filter((e) => e.supervisorId === supervisorId)
}

// ---------- Employees ----------
export function listEmployees(): Employee[] {
  return [...getStore().employees].sort((a, b) => a.name.localeCompare(b.name))
}

export function getEmployee(id: string): Employee | undefined {
  return getStore().employees.find((e) => e.id === id)
}

export function createEmployee(input: Omit<Employee, "id" | "createdAt">): Employee {
  const store = getStore()
  const emp: Employee = { ...input, id: nextId("emp", store.employees), createdAt: new Date().toISOString().slice(0, 10) }
  store.employees.push(emp)
  return emp
}

export function updateEmployee(id: string, input: Partial<Omit<Employee, "id" | "createdAt">>): Employee | undefined {
  const store = getStore()
  const emp = store.employees.find((e) => e.id === id)
  if (!emp) return undefined
  Object.assign(emp, input)
  return emp
}

// ---------- Appraisal Periods ----------
export function listAppraisalPeriods(): AppraisalPeriod[] {
  return [...getStore().appraisalPeriods].sort((a, b) => b.startDate.localeCompare(a.startDate))
}

export function getAppraisalPeriod(id: string): AppraisalPeriod | undefined {
  return getStore().appraisalPeriods.find((p) => p.id === id)
}

export function createAppraisalPeriod(input: Omit<AppraisalPeriod, "id" | "createdAt">): AppraisalPeriod {
  const store = getStore()
  const period: AppraisalPeriod = { ...input, id: nextId("per", store.appraisalPeriods), createdAt: new Date().toISOString().slice(0, 10) }
  store.appraisalPeriods.push(period)
  return period
}

export function updateAppraisalPeriod(id: string, input: Partial<Omit<AppraisalPeriod, "id" | "createdAt">>): AppraisalPeriod | undefined {
  const store = getStore()
  const period = store.appraisalPeriods.find((p) => p.id === id)
  if (!period) return undefined
  Object.assign(period, input)
  return period
}

// ---------- Assessments ----------
export function listAssessments(): Assessment[] {
  return [...getStore().assessments]
}

export function getAssessment(employeeId: string, appraisalPeriodId: string, type: Assessment["type"]): Assessment | undefined {
  return getStore().assessments.find(
    (a) => a.employeeId === employeeId && a.appraisalPeriodId === appraisalPeriodId && a.type === type,
  )
}

export function assessmentsForEmployeePeriod(employeeId: string, appraisalPeriodId: string): Assessment[] {
  return getStore().assessments.filter((a) => a.employeeId === employeeId && a.appraisalPeriodId === appraisalPeriodId)
}
