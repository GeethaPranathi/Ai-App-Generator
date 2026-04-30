"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import { LayoutDashboard, MessageSquare, Database, UserCircle } from "lucide-react";
import { useSidebarStore } from "@/stores";
import { Sheet, SheetContent } from "@/components/ui";
import { Button } from "@/components/ui";

const navigation = [
  { name: "Dashboard", href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { name: "Chat", href: ROUTES.CHAT, icon: MessageSquare },
  { name: "Knowledge Base", href: ROUTES.RAG, icon: Database },
  { name: "Profile", href: ROUTES.PROFILE, icon: UserCircle },
];

function SidebarContent({ onNavigate, className, isCollapsed }: { onNavigate?: () => void; className?: string; isCollapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <aside className={cn("flex flex-col h-full transition-all duration-300", className)}>
      <div className={cn("flex h-20 items-center transition-all duration-300", isCollapsed ? "justify-center px-0" : "px-8")}>
        <Link
          href={ROUTES.DASHBOARD}
          className="group flex items-center gap-3 font-bold text-xl tracking-tight text-brand"
          onClick={onNavigate}
        >
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20 transition-transform group-hover:scale-110">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          {!isCollapsed && <span className="animate-in fade-in slide-in-from-left-2 duration-300 whitespace-nowrap">{"AI Agent"}</span>}
        </Link>
      </div>

      <nav className="flex-1 space-y-2 p-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              title={isCollapsed ? item.name : undefined}
              className={cn(
                "group flex items-center rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all duration-300",
                isCollapsed ? "justify-center px-0 h-12 w-12 mx-auto" : "gap-4",
                isActive
                  ? "bg-brand text-brand-foreground shadow-lg shadow-brand/20"
                  : "text-muted-foreground hover:bg-brand/10 hover:text-brand"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110",
                isActive ? "text-brand-foreground" : "text-brand/70"
              )} />
              {!isCollapsed && <span className="truncate animate-in fade-in slide-in-from-left-2 duration-300">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        {!isCollapsed ? (
          <div className="rounded-3xl bg-brand/5 p-6 text-center animate-in zoom-in duration-300">
            <p className="text-xs font-bold uppercase tracking-widest text-brand/50">Pro Plan</p>
            <p className="mt-2 text-sm font-semibold text-brand">Stay Mindful</p>
            <Button variant="default" size="sm" className="mt-4 w-full rounded-2xl bg-brand text-white shadow-md">
              Upgrade
            </Button>
          </div>
        ) : (
          <div className="flex justify-center">
             <div className="h-2 w-2 rounded-full bg-brand animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}

export function Sidebar() {
  const { isOpen, close, isCollapsed } = useSidebarStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={cn(
        "hidden h-screen p-4 md:block transition-all duration-500 ease-in-out",
        isCollapsed ? "w-24" : "w-80"
      )}>
        <div className="h-full overflow-hidden rounded-[2.5rem] bg-card shadow-2xl shadow-brand/5 border border-brand/5">
          <SidebarContent isCollapsed={isCollapsed} />
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={isOpen} onOpenChange={close}>
        <SheetContent side="left" className="w-80 p-0 rounded-r-[2.5rem]">
          <SidebarContent onNavigate={close} />
        </SheetContent>
      </Sheet>
    </>
  );
}
