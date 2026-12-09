import { NavBar, TabBar } from "antd-mobile";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  FolderKanban,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle,
  Users,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { getMe } from "@/features/auth/api/auth.api";
import { useNotificationStream } from "@/features/notification/hooks/useNotificationStream";
import { NotificationBell } from "../NotificationBell/NotificationBell";
import { useAppStore } from "@/store/appStore";
import { User } from "@/types/auth";

export function AppLayout() {
  const {
    sidebarCollapsed,
    toggleSidebar,
    setUser,
  } = useAppStore();

  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const isDiagramPage = location.pathname.startsWith("/diagrams/");

  const activeMobileTab = location.pathname === "/shared" ? "/shared" : location.pathname === "/account" ? "/account" : "/projects";
  const mobileTitle = activeMobileTab === "/shared" ? "Shared" : activeMobileTab === "/account" ? "Account" : "FlowBoard";
  const [me, setMe] = useState<User | null>(null);

  useNotificationStream();

  useEffect(() => {
    async function fetchMe() {
      try {
        const user = await getMe();

        setMe(user);
        setUser(user);
      } catch (error) {
        console.error("Failed to fetch user", error);
        navigate("/auth", { replace: true });
      }
    }

    fetchMe();
  }, [navigate, setUser]);

  return (
    <div className="flow-app-shell min-h-dvh text-slate-100">
      {/* Desktop sidebar */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#202A38] bg-[#141928] transition-[width] duration-300 lg:flex",
          sidebarCollapsed ? "w-[76px]" : "w-[248px]",
        ].join(" ")}
      >
        {/* Brand */}
        <div
          className={[
            "flex h-16 items-center border-b border-[#202A38]",
            sidebarCollapsed
              ? "justify-center px-3"
              : "justify-between px-4",
          ].join(" ")}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/15">
              <Workflow className="h-5 w-5 text-white" />
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  FlowBoard
                </p>

                <p className="truncate text-[11px] text-slate-600">
                  Visual system design
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {!sidebarCollapsed && (
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-700">
              Workspace
            </p>
          )}

          <SidebarLink
            to="/projects"
            icon={FolderKanban}
            label="Projects"
            collapsed={sidebarCollapsed}
          />
        </nav>

        {/* User */}
        <div className="border-t border-[#202A38] p-3">
          {!sidebarCollapsed && (
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#263142] bg-[#121923] p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
                <UserCircle className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-medium">
                  {me?.full_name || "User"}
                </p>

                <p className="mt-0.5 truncate text-[10px] text-slate-600">
                  {me?.email || "Loading..."}
                </p>
              </div>
            </div>
          )}

          <Button
            variant="ghost"
            onClick={toggleSidebar}
            className={[
              "mb-1 h-10 w-full text-slate-500 hover:bg-white/[0.04] hover:text-slate-200",
              sidebarCollapsed ? "justify-center px-0" : "justify-start",
            ].join(" ")}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="mr-2 h-4 w-4" />
                Collapse sidebar
              </>
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={() => logout.mutate()}
            className={[
              "h-10 w-full text-slate-500 hover:bg-red-500/10 hover:text-red-400",
              sidebarCollapsed ? "justify-center px-0" : "justify-start",
            ].join(" ")}
          >
            <LogOut
              className={
                sidebarCollapsed
                  ? "h-4 w-4"
                  : "mr-2 h-4 w-4"
              }
            />

            {!sidebarCollapsed && "Logout"}
          </Button>
        </div>
      </aside>

      {/* Application */}
      <div
        className={[
          "min-h-dvh transition-[padding] duration-300",
          sidebarCollapsed
            ? "lg:pl-[76px]"
            : "lg:pl-[248px]",
        ].join(" ")}
      >
        {!isDiagramPage && <header className="flow-mobile-app-header">
          <NavBar backIcon={false} left={<span className="flow-mobile-brand"><Workflow size={20}/></span>}
            right={<NotificationBell mobile className="h-5 w-5"/>}>{mobileTitle}</NavBar>
        </header>}
        {/* Header */}
        <header className={`flow-desktop-app-header sticky top-0 z-30 ${isDiagramPage ? "hidden lg:flex" : "flex"} h-16 items-center justify-between border-b border-[#323651] bg-[#141928]/95 px-4 backdrop-blur-xl sm:px-6`}>
          <div className="flex items-center gap-3">
            {/* Mobile brand */}
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 lg:hidden">
              <Workflow className="h-4 w-4 text-white" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Workspace
              </p>

              <p className="hidden text-xs text-slate-600 sm:block">
                Build and organize your architecture
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#263142] bg-[#121923] transition-colors hover:bg-[#182131]">
              <NotificationBell className="h-5 w-5" />
            </div>

            <div className="hidden items-center gap-2 rounded-xl border border-[#263142] bg-[#121923] py-1.5 pl-2 pr-3 transition-colors hover:bg-[#182131] sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                <UserCircle className="h-4 w-4" />
              </div>

              <div className="max-w-[180px]">
                <p className="truncate text-xs font-medium">
                  {me?.full_name || "User"}
                </p>

                <p className="truncate text-[10px] text-slate-600">
                  {me?.email || "Loading..."}
                </p>
              </div>
            </div>

            {/* Mobile logout */}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => logout.mutate()}
              className="text-slate-500 hover:bg-red-500/10 hover:text-red-400 lg:hidden"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main
          className={
            isDiagramPage
              ? "h-dvh overflow-hidden p-0 lg:h-[calc(100dvh-4rem)]"
              : "flow-mobile-main min-h-[calc(100dvh-4rem)] p-4 sm:p-6 lg:p-8"
          }
        >
          <Outlet />
        </main>
        {!isDiagramPage && <nav className="flow-mobile-app-nav" aria-label="Mobile workspace navigation">
          <TabBar activeKey={activeMobileTab} onChange={key=>navigate(key)}>
            <TabBar.Item key="/projects" title="Projects" icon={<FolderKanban size={23}/>}/>
            <TabBar.Item key="/shared" title="Shared" icon={<Users size={23}/>}/>
            <TabBar.Item key="/account" title="Account" icon={<UserCircle size={23}/>}/>
          </TabBar>
        </nav>}
      </div>
    </div>
  );
}

interface SidebarLinkProps {
  to: string;
  icon: React.ElementType;
  label: string;
  collapsed: boolean;
}

function SidebarLink({
  to,
  icon: Icon,
  label,
  collapsed,
}: SidebarLinkProps) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        [
          "relative flex h-10 items-center rounded-xl px-3 text-sm font-medium transition-all",
          collapsed ? "justify-center" : "gap-3",
          isActive
            ? "bg-indigo-500/10 text-indigo-300"
            : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-200",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 h-5 w-[2px] rounded-full bg-indigo-400" />
          )}

          <Icon className="h-4 w-4 shrink-0" />

          {!collapsed && <span>{label}</span>}
        </>
      )}
    </NavLink>
  );
}
