/**
 * REST adapter. Every function maps 1:1 to a route in FRONTEND_INTEGRATION_CONTRACT.md.
 * In mock mode the same signatures resolve sample data, so views never branch on mode.
 */
import { DATA_MODE } from "./config";
import { http, json } from "./http";
import * as m from "./mock";
import type {
  AdminUser,
  AgentChatResponse,
  AgenticReview,
  ApiToken,
  AuditLog,
  CallDetail,
  CallSummary,
  CurrentUser,
  DashboardLayout,
  DashboardMetrics,
  DashRange,
  DatabaseHealth,
  HealthResponse,
  InstallerInfo,
  KbEntry,
  MfaStatus,
  NetworkInfo,
  Provider,
  ProviderTestResult,
  Triggers,
  UserAuditEntry,
} from "./types";

const mock = DATA_MODE === "mock";
const delay = <T>(v: T, ms = 280) =>
  new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));
let mockEmptyDashboard = false;
export const setMockEmptyDashboard = (v: boolean) => {
  mockEmptyDashboard = v;
};

export const api = {
  health: () =>
    mock
      ? delay<HealthResponse>({
          status: "ok",
          version: "1.1",
          profile: "demo",
          companion_connected: false,
          in_call: false,
        })
      : http<HealthResponse>("/api/health"),
  me: () =>
    mock
      ? delay<CurrentUser>({ username: "qa.lead", role: "admin" })
      : http<CurrentUser>("/api/auth/me"),
  logout: () => (mock ? delay({}) : http("/api/auth/logout", { method: "POST" })),

  dashboardLayout: () =>
    mock ? delay(m.mockLayout) : http<DashboardLayout>("/api/dashboard/layout"),
  saveDashboardLayout: (l: DashboardLayout) => {
    if (mock) {
      Object.assign(m.mockLayout, l);
      return delay(l);
    }
    return http<DashboardLayout>("/api/dashboard/layout", {
      method: "PUT",
      body: JSON.stringify(l),
    });
  },
  dashboardMetrics: (range: DashRange) =>
    mock
      ? delay(mockEmptyDashboard ? m.emptyMetrics : m.mockMetrics, 380)
      : http<DashboardMetrics>(`/api/dashboard/metrics?range=${encodeURIComponent(range)}`),

  agentChat: (message: string, live_context: unknown) =>
    mock
      ? delay<AgentChatResponse>(
          {
            reply: `Try: *"${message.length > 40 ? "What feels hardest" : "Can you walk me through"} about that right now?"*\n- Keep it open-ended\n- Reflect back what you hear`,
            provider_id: "ollama",
            kb_hits: 1,
          },
          900,
        )
      : http<AgentChatResponse>("/api/agent/chat", json({ message, live_context })),
  agenticReview: () => (mock ? delay(m.mockAgentic) : http<AgenticReview>("/api/agentic/review")),
  toggleAutomation: (id: string, enabled: boolean) => {
    if (mock) {
      const a = m.mockAgentic.automations.find((x) => x.id === id);
      if (a) a.enabled = enabled;
      return delay({});
    }
    return http(
      `/api/agentic/automations/${encodeURIComponent(id)}/toggle`,
      json({ enabled, confirmed: true }),
    );
  },

  calls: (search = "") =>
    mock
      ? delay(m.mockCalls.filter((c) => c.interaction_id.includes(search.trim())))
      : http<CallSummary[]>(`/api/calls?search=${encodeURIComponent(search)}`),
  call: (id: string) =>
    mock ? delay(m.mockCallDetail(id)) : http<CallDetail>(`/api/calls/${encodeURIComponent(id)}`),
  callAudioUrl: (id: string) => (mock ? "" : `/api/calls/${encodeURIComponent(id)}/audio`),
  setChecklistItem: (item_id: string, done: boolean) =>
    mock ? delay({}) : http("/api/call/checklist", json({ item_id, done })),

  kb: () => (mock ? delay(m.mockKb) : http<KbEntry[]>("/api/kb")),
  addKb: (e: Omit<KbEntry, "id">) => {
    if (mock) {
      m.mockKb.push({ ...e, id: `kb${m.mockKb.length + 1}-${e.title.length}` });
      return delay({});
    }
    return http("/api/kb", json(e));
  },
  deleteKb: (id: string) => {
    if (mock) {
      const i = m.mockKb.findIndex((k) => k.id === id);
      if (i >= 0) m.mockKb.splice(i, 1);
      return delay({});
    }
    return http(`/api/kb/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
  importKb: (file: File) => {
    if (mock) return delay<{ status: string }>({ status: "sample import accepted" }, 650);
    const body = new FormData();
    body.append("file", file);
    return http<Record<string, unknown>>("/api/kb/import", { method: "POST", body });
  },
  triggers: () => (mock ? delay(m.mockTriggers) : http<Triggers>("/api/triggers")),
  saveTriggers: (t: Triggers) => {
    if (mock) {
      Object.assign(m.mockTriggers, t);
      return delay({});
    }
    return http("/api/triggers", { method: "PUT", body: JSON.stringify(t) });
  },

  installerInfo: () =>
    mock ? delay(m.mockInstaller) : http<InstallerInfo>("/api/companion/installer/info"),
  installerDownloadUrl: "/api/companion/installer/download",

  mfaStatus: () => (mock ? delay(m.mockMfa) : http<MfaStatus>("/api/mfa/status")),
  adminUsers: () => (mock ? delay(m.mockUsers) : http<AdminUser[]>("/api/admin/users")),
  resetUserMfa: (username: string) => {
    if (mock) {
      const u = m.mockUsers.find((x) => x.username === username);
      if (u) u.mfa_count = 0;
      return delay({});
    }
    return http(`/api/admin/users/${encodeURIComponent(username)}/reset-mfa`, { method: "POST" });
  },
  userAudit: () =>
    mock
      ? delay<UserAuditEntry[]>([
          { username: "qa.lead", action: "provider_test", status: "ok" },
          { username: "ops.super", action: "layout_update", status: "ok" },
        ])
      : http<UserAuditEntry[]>("/api/admin/user-audit"),
  providers: () => (mock ? delay(m.mockProviders) : http<Provider[]>("/api/admin/providers")),
  testProvider: (id: string) =>
    mock
      ? delay<ProviderTestResult>(
          {
            status: "ok",
            reply: "Sandbox connection verified",
            redacted_count: 2,
            latency_ms: 412,
          },
          700,
        )
      : http<ProviderTestResult>(`/api/admin/providers/${encodeURIComponent(id)}/test`, {
          method: "POST",
        }),
  audit: () => (mock ? delay(m.mockAudit) : http<AuditLog[]>("/api/admin/audit")),
  network: () => (mock ? delay(m.mockNetwork) : http<NetworkInfo>("/api/admin/network")),
  database: () => (mock ? delay(m.mockDb) : http<DatabaseHealth>("/api/admin/database")),
  tokens: () => (mock ? delay(m.mockTokens) : http<ApiToken[]>("/api/admin/tokens")),
};

/** Query keys, shared so mutations can invalidate precisely. */
export const qk = {
  layout: ["dashboard", "layout"] as const,
  metrics: (r: DashRange) => ["dashboard", "metrics", r] as const,
  agentic: ["agentic"] as const,
  calls: (s: string) => ["calls", s] as const,
  call: (id: string) => ["call", id] as const,
  installer: ["installer"] as const,
  admin: (k: string) => ["admin", k] as const,
};
