import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DATA_MODE, wsUrl } from "./config";
import { initialLiveState, reduceLive, type LiveState } from "./live-reducer";
import { mockCallEvents } from "./mock";
import type { ChatMessage, UiStreamEvent } from "./types";
import type { CopilotMode } from "./workspace-ui";

type WsStatus = "idle" | "connecting" | "open" | "closed";

interface CoachContextValue {
  live: LiveState;
  dispatch: (ev: UiStreamEvent) => void;
  wsStatus: WsStatus;
  mode: typeof DATA_MODE;
  /** Demo-only helpers (no-ops in live mode). */
  simulateCall: () => void;
  endSimulatedCall: () => void;
  toggleCompanion: () => void;
  chat: ChatMessage[];
  setChat: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  ui: { tutorial: boolean; installer: boolean; copilot: boolean; copilotMode: CopilotMode };
  setUi: (patch: Partial<CoachContextValue["ui"]>) => void;
}

const CoachContext = createContext<CoachContextValue | null>(null);

/** Connects to /ws/ui (cookie auth) and feeds events into reduceLive. Reconnects after 3s. */
function useUiStream(enabled: boolean, dispatch: (ev: UiStreamEvent) => void) {
  const [status, setStatus] = useState<WsStatus>("idle");
  useEffect(() => {
    if (!enabled) return;
    let ws: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const connect = () => {
      setStatus("connecting");
      ws = new WebSocket(wsUrl("/ws/ui"));
      ws.onopen = () => setStatus("open");
      ws.onmessage = (e) => {
        try {
          dispatch(JSON.parse(String(e.data)) as UiStreamEvent);
        } catch {
          /* ignore malformed frame */
        }
      };
      ws.onclose = () => {
        setStatus("closed");
        if (!stopped) timer = setTimeout(connect, 3000);
      };
    };
    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      ws?.close();
    };
  }, [enabled, dispatch]);
  return status;
}

export function CoachProvider({ children }: { children: ReactNode }) {
  const [live, rawDispatch] = useReducer(reduceLive, initialLiveState);
  const dispatch = useCallback((ev: UiStreamEvent) => rawDispatch(ev), []);
  const wsStatus = useUiStream(DATA_MODE === "live", dispatch);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [ui, setUiState] = useState<CoachContextValue["ui"]>({
    tutorial: false,
    installer: false,
    copilot: false,
    copilotMode: "popup",
  });
  const setUi = useCallback((p: Partial<typeof ui>) => setUiState((s) => ({ ...s, ...p })), []);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const simulateCall = useCallback(() => {
    if (DATA_MODE !== "mock") return;
    clearTimers();
    const now = Date.now() / 1000;
    for (const { at, ev } of mockCallEvents(now))
      timers.current.push(setTimeout(() => dispatch(ev), at));
  }, [dispatch]);

  const endSimulatedCall = useCallback(() => {
    clearTimers();
    dispatch({ type: "CALL_END", interaction_id: "demo", qa_score: 89, duration_sec: 640 });
  }, [dispatch]);

  const toggleCompanion = useCallback(() => {
    if (DATA_MODE === "mock")
      dispatch({ type: "COMPANION_STATUS", connected: !live.companionConnected });
  }, [dispatch, live.companionConnected]);

  useEffect(() => () => clearTimers(), []);

  const value = useMemo(
    () => ({
      live,
      dispatch,
      wsStatus,
      mode: DATA_MODE,
      simulateCall,
      endSimulatedCall,
      toggleCompanion,
      chat,
      setChat,
      ui,
      setUi,
    }),
    [live, dispatch, wsStatus, simulateCall, endSimulatedCall, toggleCompanion, chat, ui, setUi],
  );
  return <CoachContext.Provider value={value}>{children}</CoachContext.Provider>;
}

export function useCoach() {
  const ctx = useContext(CoachContext);
  if (!ctx) throw new Error("useCoach must be used inside <CoachProvider>");
  return ctx;
}

/** Seconds since call start, ticking every 250ms while a call is active. */
export function useElapsed(startedAt: number | undefined) {
  const [now, setNow] = useState(() => Date.now() / 1000);
  useEffect(() => {
    if (startedAt === undefined) return;
    const t = setInterval(() => setNow(Date.now() / 1000), 250);
    return () => clearInterval(t);
  }, [startedAt]);
  return startedAt === undefined ? 0 : Math.max(0, now - startedAt);
}
