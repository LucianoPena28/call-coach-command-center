import type { ActiveCall, LiveStats, UiStreamEvent } from "./types";

export interface LiveState {
  companionConnected: boolean;
  activeCall: ActiveCall | null;
  nudges: string[];
  stats: LiveStats;
  lastCallEnd: { interaction_id: string; qa_score: number; duration_sec: number } | null;
}

export const initialLiveState: LiveState = {
  companionConnected: false,
  activeCall: null,
  nudges: [],
  stats: { avg_wpm: 0, filler_count: 0, talk_to_listen: 0.5, mute_sec: 0 },
  lastCallEnd: null,
};

const DEFAULT_COACHING = {
  focus_topic: "Opening & Rapport",
  suggestion: "Warmly greet the caller and verify comfort.",
};

/** Pure reducer for /ws/ui events — same semantics as the v1.1 vanilla client. */
export function reduceLive(state: LiveState, msg: UiStreamEvent): LiveState {
  switch (msg.type) {
    case "SYNC":
      return { ...state, companionConnected: msg.companion_connected, activeCall: msg.active_call };
    case "COMPANION_STATUS":
      return { ...state, companionConnected: msg.connected };
    case "CALL_START":
      return {
        ...state,
        nudges: [],
        lastCallEnd: null,
        activeCall: {
          interaction_id: msg.interaction_id,
          started_at: msg.started_at,
          muted: false,
          checklist: msg.checklist,
          transcript: [],
          coaching: DEFAULT_COACHING,
        },
      };
    case "MUTE_STATE":
      if (!state.activeCall) return state;
      return { ...state, activeCall: { ...state.activeCall, muted: msg.muted } };
    case "TRANSCRIPT":
      if (!state.activeCall) return state;
      return {
        ...state,
        activeCall: {
          ...state.activeCall,
          transcript: [...state.activeCall.transcript, msg.entry],
        },
        nudges: msg.nudges?.length ? [...msg.nudges, ...state.nudges].slice(0, 5) : state.nudges,
        stats: msg.stats ?? state.stats,
      };
    case "COACHING":
      if (!state.activeCall) return state;
      return {
        ...state,
        activeCall: { ...state.activeCall, coaching: msg.coaching, checklist: msg.checklist },
      };
    case "CHECKLIST":
      if (!state.activeCall) return state;
      return { ...state, activeCall: { ...state.activeCall, checklist: msg.checklist } };
    case "CALL_END":
      return {
        ...state,
        activeCall: null,
        lastCallEnd: {
          interaction_id: msg.interaction_id,
          qa_score: msg.qa_score,
          duration_sec: msg.duration_sec,
        },
      };
    default:
      return state;
  }
}
