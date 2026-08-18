import { LoginForm } from "./login-form"

export default async function HrLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>
}) {
  const { from } = await searchParams

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-lg bg-primary font-heading text-lg font-bold text-primary-foreground">
            G
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-xl font-semibold text-foreground">GBoS HR Administration</h1>
            <p className="text-sm text-muted-foreground">Sign in to manage employee appraisals</p>
          </div>
        </div>
        <LoginForm from={from} />
        <p className="text-center text-xs text-muted-foreground">
          Employees and supervisors do not need to sign in. Use the public appraisal forms instead.
        </p>
      </div>
    </main>
  )
}
