import Link from "next/link"
import { ShieldCheckIcon, ClipboardListIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function Home() {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="flex w-full max-w-2xl flex-col gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-14 items-center justify-center rounded-xl bg-primary font-sans text-xl font-bold text-primary-foreground">
            G
          </div>
          <h1 className="font-sans text-2xl font-semibold text-foreground">
            GBoS Digital Employee Performance Appraisal System
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            A digital appraisal workflow for the Gambia Bureau of Statistics — self and supervisor assessments,
            managed centrally by HR.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <ClipboardListIcon className="size-5 text-primary" />
              <CardTitle>Employee & Supervisor Forms</CardTitle>
              <CardDescription>
                Public self and supervisor assessment forms will be available here once Phase 1 is deployed to this
                project.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" disabled className="w-full">
                Coming in Phase 1
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheckIcon className="size-5 text-primary" />
              <CardTitle>HR Administration</CardTitle>
              <CardDescription>
                Manage employees, departments, supervisors, appraisal periods, and review submitted assessments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" nativeButton={false} render={<Link href="/hr/login">Sign in to HR Admin</Link>} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
