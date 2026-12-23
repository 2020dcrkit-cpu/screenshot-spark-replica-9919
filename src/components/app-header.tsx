import { FlaskConical } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { useDb } from "@/lib/crm-store";

export function AppHeader() {
  const { settings } = useDb();
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur-sm sm:px-6">
      <SidebarTrigger aria-label="Open or close menu" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{settings.instituteName}</p>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">
          {settings.address}
        </p>
      </div>
      <span
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning"
        title="All records are fictional examples and are saved only in this browser."
      >
        <FlaskConical className="size-3.5" />
        Sample data
        <span className="hidden md:inline">· saved in this browser only</span>
      </span>
      <div className="hidden items-center gap-2 sm:flex">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          PO
        </span>
        <span className="hidden text-sm font-medium lg:inline">{settings.officer}</span>
      </div>
    </header>
  );
}
