import { getSession } from "@/lib/auth"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { HrSidebar } from "@/components/hr/hr-sidebar"
import { Separator } from "@/components/ui/separator"

export default async function HrLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  // /hr/login renders without the shell. Proxy handles the actual auth
  // redirect; this is just to avoid flashing the sidebar on that route.
  if (!session) {
    return <>{children}</>
  }

  return (
    <SidebarProvider>
      <HrSidebar username={session.username} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <span className="text-sm font-medium text-muted-foreground">GBoS HR Administration</span>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
