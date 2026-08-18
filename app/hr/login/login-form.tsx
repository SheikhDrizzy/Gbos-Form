"use client"

import { useActionState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { loginAction, type LoginResult } from "./actions"

export function LoginForm({ from }: { from?: string }) {
  const [state, formAction, isPending] = useActionState<LoginResult, FormData>(loginAction, {})

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction}>
          <input type="hidden" name="from" value={from || "/hr"} />
          <FieldGroup>
            <Field data-invalid={!!state?.error}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input id="username" name="username" autoComplete="username" placeholder="admin" required />
            </Field>
            <Field data-invalid={!!state?.error}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
              <FieldError>{state?.error}</FieldError>
            </Field>
            <Field>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Spinner data-icon="inline-start" /> : null}
                Sign in
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
