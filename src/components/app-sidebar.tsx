import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BellRing,
  Briefcase,
  Building2,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  ListChecks,
  Send,
  Settings,
  Trophy,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export const NAV_ITEMS = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Students", to: "/students", icon: GraduationCap },
  { title: "Companies & HR", to: "/companies", icon: Building2 },
  { title: "Job Vacancies", to: "/vacancies", icon: Briefcase },
  { title: "Candidate Shortlisting", to: "/shortlisting", icon: ListChecks },
  { title: "Resume Shared", to: "/resume-shared", icon: Send },
  { title: "Interview Schedule", to: "/interviews", icon: CalendarClock },
  { title: "Attendance Tracking", to: "/attendance", icon: ClipboardCheck },
  { title: "Interview Results", to: "/results", icon: Trophy },
  { title: "Offer & Joining", to: "/offers", icon: Handshake },
  { title: "Follow-ups", to: "/follow-ups", icon: BellRing },
  { title: "Reports", to: "/reports", icon: BarChart3 },
  { title: "Settings", to: "/settings", icon: Settings },
] as const;

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (router) => router.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-4">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpenMobile(false)}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
            SV
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold text-sidebar-accent-foreground">
                SV InfoTech
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/70">
                Placement CRM
              </span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.to}
                    tooltip={item.title}
                    className="h-9 data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:hover:bg-sidebar-primary"
                  >
                    <Link to={item.to} onClick={() => setOpenMobile(false)}>
                      <item.icon className="size-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="border-t border-sidebar-border px-4 py-3 text-xs text-sidebar-foreground/70">
          Dilsukhnagar, Hyderabad
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
