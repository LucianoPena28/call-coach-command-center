/** Sample data used only when DATA_MODE === "mock". Contains no real PHI. */
import type {
  AdminUser,
  AgenticReview,
  ApiToken,
  AuditLog,
  CallDetail,
  CallSummary,
  ChecklistItem,
  DashboardLayout,
  DashboardMetrics,
  DatabaseHealth,
  InstallerInfo,
  KbEntry,
  MfaStatus,
  NetworkInfo,
  Provider,
  TranscriptEntry,
  Triggers,
  UiStreamEvent,
} from "./types";

export const mockLayout: DashboardLayout = {
  range: "7d",
  widgets: [
    "summary_kpis",
    "pacing_chart",
    "qa_trend",
    "checklist_breakdown",
    "vocal_delivery",
    "agentic_advisor",
  ],
};

const series = [
  ["c-7f21a0", 82, 812],
  ["c-91be44", 76, 655],
  ["c-a03c19", 88, 921],
  ["c-b4410e", 91, 958],
  ["c-c7e2d3", 79, 702],
  ["c-d19a7b", 85, 880],
  ["c-e552f0", 93, 1004],
  ["c-f0aa12", 87, 903],
] as const;

export const mockMetrics: DashboardMetrics = {
  total_calls: 42,
  avg_duration_sec: 847,
  avg_qa_score: 86,
  avg_wpm: 148,
  avg_fillers: 4.2,
  avg_talk_listen: 0.44,
  target_reached_count: 19,
  series: series.map(([id, qa_score, duration_sec]) => ({ id, qa_score, duration_sec })),
  checklist_completion: [
    { label: "Verified identity (2 identifiers)", pct: 98 },
    { label: "Reviewed current medications", pct: 91 },
    { label: "Explored adherence barriers", pct: 74 },
    { label: "Confirmed refill timing", pct: 83 },
    { label: "Offered follow-up", pct: 66 },
  ],
};

export const emptyMetrics: DashboardMetrics = {
  total_calls: 0,
  avg_duration_sec: 0,
  avg_qa_score: null,
  avg_wpm: 0,
  avg_fillers: 0,
  avg_talk_listen: 0,
  target_reached_count: 0,
  series: [],
  checklist_completion: [],
};

export const mockAgentic: AgenticReview = {
  recommendation:
    "**Adherence barrier exploration** is trailing other checklist items at 74%.\n- Consider adding a KB prompt on transportation and cost barriers.\n- Calls that reach 15:00 score 9 points higher on average.\n- Filler rate is steady; no coaching change needed.",
  automations: [
    {
      id: "auto-kb",
      name: "Suggest KB prompts from low-scoring calls",
      description: "Drafts new prompts for admin review.",
      enabled: true,
      require_confirm: true,
    },
    {
      id: "auto-digest",
      name: "Weekly QA digest",
      description: "Summarises trends for supervisors every Monday.",
      enabled: false,
      require_confirm: true,
    },
    {
      id: "auto-pacing",
      name: "Adaptive pacing nudges",
      description: "Tunes the 12:00 warning per agent history.",
      enabled: true,
      require_confirm: false,
    },
  ],
};

export const mockCalls: CallSummary[] = series.map(([id, qa, dur], i) => ({
  interaction_id: `${id}-${(4821 + i * 37).toString(16)}-2d9e-4b1a`,
  duration_sec: dur,
  qa_score: qa,
  filler_count: ((i * 3) % 7) + 1,
}));

const script: Array<[number, string]> = [
  [0, "Good afternoon, thank you for calling the care line. How are you feeling today?"],
  [1, "Hi, I'm doing okay. I had a question about my refill."],
  [0, "Of course, I'm happy to help. Before we start, could you confirm your date of birth?"],
  [1, "Sure, it's [REDACTED]."],
  [0, "Thank you. Tell me a bit about how the current medication has been working for you."],
  [1, "Mostly fine, but getting to the pharmacy has been hard lately."],
  [0, "That sounds frustrating. What usually gets in the way when you try to pick it up?"],
  [1, "The bus schedule changed, and it's a long trip now."],
];

export function mockTranscript(): TranscriptEntry[] {
  return script.map(([channel, text], i) => ({
    ts: 6 + i * 21,
    channel,
    speaker: channel === 0 ? "Agent" : "Caller",
    text,
  }));
}

export function mockCallDetail(id: string): CallDetail {
  const s = mockCalls.find((c) => c.interaction_id === id) ?? mockCalls[0]!;
  return { ...s, transcript: mockTranscript() };
}

export const mockInstaller: InstallerInfo = {
  available: true,
  filename: "HipaaCallCoachCompanion-Setup.exe",
  size_bytes: 48_200_000,
  sha256: "3f9a…sample…c21e",
};

export const mockUsers: AdminUser[] = [
  { username: "agent.rivera", role: "agent", mfa_count: 2 },
  { username: "agent.okafor", role: "agent", mfa_count: 3 },
  { username: "qa.lead", role: "admin", mfa_count: 2 },
  { username: "ops.super", role: "superuser", mfa_count: 1 },
];

export const mockMfa: MfaStatus = {
  methods: [
    { label: "Security key", method_type: "webauthn" },
    { label: "Authenticator app", method_type: "totp" },
  ],
};

export const mockProviders: Provider[] = [
  {
    id: "ollama",
    name: "Ollama",
    model: "llama3.1:8b",
    icon: "/provider-icons/ollama.svg",
    is_local: true,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    model: "claude-sonnet",
    icon: "/provider-icons/anthropic.svg",
    is_local: false,
  },
  {
    id: "openai",
    name: "OpenAI",
    model: "gpt-4o-mini",
    icon: "/provider-icons/openai.svg",
    is_local: false,
  },
  {
    id: "groq",
    name: "Groq",
    model: "llama-3.1-70b",
    icon: "/provider-icons/groq.svg",
    is_local: false,
  },
];

export const mockAudit: AuditLog[] = [
  {
    provider_id: "ollama",
    task_type: "live_coaching",
    target_host: "localhost",
    redacted_count: 0,
    status: "ok",
  },
  {
    provider_id: "anthropic",
    task_type: "qa_scoring",
    target_host: "sandbox",
    redacted_count: 6,
    status: "ok",
  },
  {
    provider_id: "openai",
    task_type: "summary",
    target_host: "sandbox",
    redacted_count: 3,
    status: "blocked",
  },
  {
    provider_id: "ollama",
    task_type: "copilot_chat",
    target_host: "localhost",
    redacted_count: 0,
    status: "ok",
  },
];

export const mockKb: KbEntry[] = [
  {
    id: "kb1",
    title: "Transportation barriers",
    tags: "adherence,access",
    prompt: "What makes it hard to get to the pharmacy right now?",
  },
  {
    id: "kb2",
    title: "Side effects",
    tags: "medication",
    prompt: "How has your body been responding since you started?",
  },
  {
    id: "kb3",
    title: "Cost concerns",
    tags: "adherence,cost",
    prompt: "Has the cost of your medication changed how you take it?",
  },
];

export const mockTriggers: Triggers = {
  opening_phrases: ["thank you for calling", "good morning, care line"],
  closing_phrases: ["have a great day", "thank you for your time"],
};

export const mockNetwork: NetworkInfo = {
  version: "1.1",
  lan_endpoint: "https://10.0.0.10:8443",
  tailscale_call_url: "https://call.example.internal",
  tailscale_qa_url: "https://qa.example.internal",
  webauthn_apex_rp_id: "example.internal",
};

export const mockDb: DatabaseHealth = {
  tables: { calls: 42, transcripts: 1310, kb: 3, audit: 228 },
  migrations: [1, 2, 3, 4],
  kb_fts_count: 3,
};

export const mockTokens: ApiToken[] = [{ name: "bi-export", scopes: "calls:read metrics:read" }];

const checklist: ChecklistItem[] = [
  { id: "id", label: "Verify identity (2 identifiers)", done: false },
  { id: "meds", label: "Review current medications", done: false },
  { id: "barriers", label: "Explore adherence barriers", done: false },
  { id: "refill", label: "Confirm refill timing", done: false },
  { id: "follow", label: "Offer follow-up", done: false },
];

/** Scripted /ws/ui event sequence for the demo "Simulate test call" button. */
export function mockCallEvents(now: number): Array<{ at: number; ev: UiStreamEvent }> {
  const out: Array<{ at: number; ev: UiStreamEvent }> = [
    {
      at: 0,
      ev: {
        type: "CALL_START",
        interaction_id: "demo-" + Math.floor(now).toString(16),
        started_at: now - 610,
        checklist,
      },
    },
  ];
  script.forEach(([channel, text], i) => {
    const at = 1200 + i * 2200;
    if (channel === 1) out.push({ at: at - 150, ev: { type: "MUTE_STATE", muted: true } });
    else out.push({ at: at - 150, ev: { type: "MUTE_STATE", muted: false } });
    out.push({
      at,
      ev: {
        type: "TRANSCRIPT",
        entry: { ts: 610 + i * 12, channel, speaker: channel === 0 ? "Agent" : "Caller", text },
        nudges:
          i === 4 ? ["Slow down slightly — 172 WPM"] : i === 6 ? ["Nice open-ended question"] : [],
        stats: {
          avg_wpm: 140 + i * 4,
          filler_count: Math.floor(i / 3),
          talk_to_listen: 0.58 - i * 0.02,
          mute_sec: i * 9,
        },
      },
    });
  });
  out.push({
    at: 5600,
    ev: {
      type: "COACHING",
      coaching: {
        focus_topic: "Medication review",
        suggestion: "Ask how they take it day to day — timing, food, and missed doses.",
      },
      checklist: checklist.map((c) => (c.id === "id" ? { ...c, done: true } : c)),
    },
  });
  out.push({
    at: 14800,
    ev: {
      type: "COACHING",
      coaching: {
        focus_topic: "Adherence barrier: transport",
        suggestion:
          "Explore alternatives: mail-order refills or a 90-day supply. Ask what would feel easiest.",
      },
      checklist: checklist.map((c) =>
        c.id === "id" || c.id === "meds" ? { ...c, done: true } : c,
      ),
    },
  });
  return out;
}
