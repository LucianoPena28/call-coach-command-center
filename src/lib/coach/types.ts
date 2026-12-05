/**
 * Typed mirror of FRONTEND_INTEGRATION_CONTRACT.md (v1.1).
 * Field names match the backend payloads exactly — do not rename.
 */

export type Role = "agent" | "admin" | "superuser";
export type AuthStage = "login" | "pw_change" | "mfa_enroll" | "mfa_verify" | "ready";
export type MainTab = "dashboard" | "live" | "qa" | "admin";
export type AdminSubTab = "users" | "mfa" | "providers" | "agentic" | "triggers" | "kb" | "network";
export type DashRange = "today" | "7d" | "30d" | "all";
export type WidgetId =
  | "summary_kpis"
  | "pacing_chart"
  | "qa_trend"
  | "checklist_breakdown"
  | "vocal_delivery"
  | "agentic_advisor";

export interface LoginResponse extends CurrentUser {
  must_change_password?: boolean;
  mfa_enroll_required?: boolean;
  mfa_required?: boolean;
  methods?: string[];
}
export interface PasswordChangeResponse {
  status: string;
  next: AuthStage;
}
export interface TotpSetup {
  secret: string;
  otpauth_uri: string;
  qr_svg: string;
}
export interface RecoveryResponse {
  id: string;
  codes: string[];
  enrolled_count: number;
}
export interface WebAuthnBegin {
  options: Record<string, unknown>;
  rp_id?: string;
}

export interface CurrentUser {
  username: string;
  role: Role;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TranscriptEntry {
  ts: number;
  /** 0 = agent, 1 = caller */
  channel: number;
  speaker: string;
  text: string;
}

export interface LiveStats {
  avg_wpm: number;
  filler_count: number;
  talk_to_listen: number;
  mute_sec: number;
}

export interface Coaching {
  focus_topic: string;
  suggestion: string;
  completed_ids?: string[];
}

export interface ActiveCall {
  interaction_id: string;
  started_at: number;
  muted: boolean;
  checklist: ChecklistItem[];
  transcript: TranscriptEntry[];
  coaching: Coaching;
}

/* ---------- /ws/ui events ---------- */
export type UiStreamEvent =
  | { type: "SYNC"; companion_connected: boolean; active_call: ActiveCall | null }
  | { type: "COMPANION_STATUS"; connected: boolean }
  | { type: "CALL_START"; interaction_id: string; started_at: number; checklist: ChecklistItem[] }
  | { type: "MUTE_STATE"; muted: boolean }
  | { type: "TRANSCRIPT"; entry: TranscriptEntry; nudges?: string[]; stats?: LiveStats }
  | { type: "COACHING"; coaching: Coaching; checklist: ChecklistItem[] }
  | { type: "CHECKLIST"; checklist: ChecklistItem[] }
  | { type: "CALL_END"; interaction_id: string; qa_score: number; duration_sec: number };

/* ---------- REST ---------- */
export interface HealthResponse {
  status: string;
  version: string;
  profile: string;
  companion_connected: boolean;
  in_call: boolean;
}

export interface DashboardLayout {
  range: DashRange;
  widgets: WidgetId[];
}

export interface SeriesPoint {
  id: string;
  qa_score: number;
  duration_sec: number;
}

export interface DashboardMetrics {
  total_calls: number;
  avg_duration_sec: number;
  avg_qa_score: number | null;
  avg_wpm: number;
  avg_fillers: number;
  avg_talk_listen: number;
  target_reached_count: number;
  series: SeriesPoint[];
  checklist_completion: Array<{ label: string; pct: number }>;
}

export interface Automation {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  require_confirm: boolean;
}

export interface AgenticReview {
  recommendation: string;
  automations: Automation[];
}

export interface AgentChatResponse {
  reply: string;
  provider_id: string;
  kb_hits: number;
}

export interface CallSummary {
  interaction_id: string;
  duration_sec: number;
  qa_score: number;
  filler_count: number;
}

export interface CallDetail extends CallSummary {
  transcript: TranscriptEntry[];
}

export interface InstallerInfo {
  available: boolean;
  filename: string;
  size_bytes?: number;
  sha256: string;
}

export interface AdminUser {
  username: string;
  role: Role;
  mfa_count: number;
}

export interface MfaMethod {
  label: string;
  method_type: string;
}

export interface MfaStatus {
  enrolled_count?: number;
  min_required?: number;
  methods: MfaMethod[];
  compliant?: boolean;
  must_change_password?: boolean;
}

export interface Provider {
  id: string;
  name: string;
  model: string;
  icon: string;
  is_local: boolean;
}

export interface AuditLog {
  provider_id: string;
  task_type: string;
  target_host: string;
  redacted_count: number;
  status: string;
}

export interface KbEntry {
  id: string;
  title: string;
  tags: string;
  prompt: string;
}

export interface Triggers {
  opening_phrases: string[];
  closing_phrases: string[];
  [key: string]: unknown;
}

export interface NetworkInfo {
  version?: string;
  lan_endpoint?: string;
  tailscale_call_url?: string;
  tailscale_qa_url?: string;
  webauthn_apex_rp_id?: string;
}

export interface DatabaseHealth {
  tables: Record<string, number>;
  migrations: unknown[];
  kb_fts_count?: number;
}

export interface ApiToken {
  name: string;
  scopes: string;
}

/** The contract does not prescribe user-audit field names; render returned fields generically. */
export type UserAuditEntry = Record<string, unknown>;

export interface ProviderTestResult {
  status?: string;
  reply?: string;
  redacted_count?: number;
  latency_ms?: number;
  [key: string]: unknown;
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}
