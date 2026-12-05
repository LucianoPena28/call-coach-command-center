import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AudioLines, BookOpenText, Bot, KeyRound, Network, ShieldCheck, Users } from "lucide-react";
import { ArrowRow } from "@/components/coach/common/ArrowNavigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, SkeletonBlock } from "@/components/coach/common/EmptyState";
import { RequestError } from "@/components/coach/common/RequestState";
import { api } from "@/lib/coach/api";
import type { AdminSubTab } from "@/lib/coach/types";
import { UsersAdmin } from "./UsersAdmin";
import { SecurityAdmin } from "./SecurityAdmin";
import { ProvidersAdmin } from "./ProvidersAdmin";
import { AutomationsAdmin } from "./AutomationsAdmin";
import { TriggersAdmin } from "./TriggersAdmin";
import { KnowledgeAdmin } from "./KnowledgeAdmin";
import { NetworkAdmin } from "./NetworkAdmin";

const ADMIN_TABS = [
  { id: "users", label: "Users & Credentials", short: "Users", icon: Users, component: UsersAdmin },
  {
    id: "mfa",
    label: "Security & MFA",
    short: "Security",
    icon: KeyRound,
    component: SecurityAdmin,
  },
  {
    id: "providers",
    label: "AI Providers & Sandbox",
    short: "Providers",
    icon: ShieldCheck,
    component: ProvidersAdmin,
  },
  {
    id: "agentic",
    label: "Automations & Agentic AI",
    short: "Automations",
    icon: Bot,
    component: AutomationsAdmin,
  },
  {
    id: "triggers",
    label: "Call Triggers & Checklists",
    short: "Triggers",
    icon: AudioLines,
    component: TriggersAdmin,
  },
  {
    id: "kb",
    label: "Knowledge Base & Calibration",
    short: "Knowledge",
    icon: BookOpenText,
    component: KnowledgeAdmin,
  },
  {
    id: "network",
    label: "Database & Network",
    short: "Network",
    icon: Network,
    component: NetworkAdmin,
  },
] as const;

export function AdminWorkspace() {
  const meQ = useQuery({ queryKey: ["me"], queryFn: api.me });
  const [tab, setTab] = useState<AdminSubTab>("users");
  const isAdmin = meQ.data?.role === "admin" || meQ.data?.role === "superuser";

  if (meQ.isPending)
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-12" />
        <SkeletonBlock className="h-72" />
      </div>
    );
  if (meQ.isError)
    return <RequestError label="your access level" onRetry={() => void meQ.refetch()} />;
  if (!isAdmin)
    return (
      <EmptyState
        icon={<ShieldCheck className="size-5" />}
        title="Administrator access required"
        hint="This workspace is available to admin and superuser roles."
        className="min-h-72"
      />
    );

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        const next = ADMIN_TABS.find((item) => item.id === value);
        if (next) setTab(next.id);
      }}
    >
      <ArrowRow label="administration tabs">
        <TabsList
          data-tour="admin-tabs"
          className="flex h-auto w-max min-w-full justify-start gap-1 rounded-xl border border-border/70 bg-surface-1 p-1"
        >
          {ADMIN_TABS.map((item) => (
            <TabsTrigger
              key={item.id}
              value={item.id}
              className="shrink-0 gap-2 px-3 py-2 text-xs data-[state=active]:bg-surface-3 data-[state=active]:text-foreground"
            >
              <item.icon className="size-3.5" />
              <span className="hidden md:inline">{item.label}</span>
              <span className="md:hidden">{item.short}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </ArrowRow>
      {ADMIN_TABS.map((item) => (
        <TabsContent key={item.id} value={item.id} className="mt-4 animate-view-in">
          <item.component />
        </TabsContent>
      ))}
    </Tabs>
  );
}
