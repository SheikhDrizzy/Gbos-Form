"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboardIcon,
  UsersIcon,
  Building2Icon,
  UserCogIcon,
  CalendarRangeIcon,
  ClipboardListIcon,
  LogOutIcon,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { logoutAction } from "@/app/hr/actions"

const NAV_ITEMS = [
  { title: "Dashboard", url: "/hr", icon: LayoutDashboardIcon },
  { title: "Employees", url: "/hr/employees", icon: UsersIcon },
  { title: "Departments", url: "/hr/departments", icon: Building2Icon },
  { title: "Supervisors", url: "/hr/supervisors", icon: UserCogIcon },
  { title: "Appraisal Periods", url: "/hr/appraisal-periods", icon: CalendarRangeIcon },
  { title: "Assessments", url: "/hr/assessments", icon: ClipboardListIcon },
]

export function HrSidebar({ username }: { username: string }) {
  const pathname = usePathname()

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary font-heading text-sm font-bold text-sidebar-primary-foreground">
            G
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-sidebar-foreground">GBoS HR Admin</span>
            <span className="text-xs text-sidebar-foreground/60">Appraisal Management</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const isActive = item.url === "/hr" ? pathname === "/hr" : pathname.startsWith(item.url)
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={
                        <Link href={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-medium text-sidebar-foreground">{username}</span>
            <span className="text-xs text-sidebar-foreground/60">HR Administrator</span>
          </div>
          <form action={logoutAction}>
            <SidebarMenuButton
              tooltip="Sign out"
              className="w-auto"
              render={
                <button type="submit" aria-label="Sign out">
                  <LogOutIcon />
                </button>
              }
            />
          </form>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
