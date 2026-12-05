import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { flushSync } from "react-dom";
import { api } from "@/lib/coach/api";
import { ApiError } from "@/lib/coach/http";
import { pendingStage } from "@/lib/coach/auth-ui";
import type { AuthStage, CurrentUser, MfaStatus } from "@/lib/coach/types";

interface Session {
  user: CurrentUser | null;
  stage: AuthStage;
  mfa?: MfaStatus;
}
interface SessionContext {
  session: Session | undefined;
  loading: boolean;
  error: boolean;
  refresh: () => Promise<Session>;
  setStage: (stage: AuthStage) => void;
  signOut: () => Promise<void>;
}
const Context = createContext<SessionContext | null>(null);
async function readSession(): Promise<Session> {
  try {
    return { user: await api.me(), stage: "ready" };
  } catch (error) {
    if (!(error instanceof ApiError) || (error.status !== 401 && error.status !== 403)) throw error;
    try {
      const mfa = await api.mfaStatus();
      return { user: null, stage: pendingStage(mfa), mfa };
    } catch (mfaError) {
      if (!(mfaError instanceof ApiError) || (mfaError.status !== 401 && mfaError.status !== 403))
        throw mfaError;
      return { user: null, stage: "login" };
    }
  }
}
export function SessionProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [hydrated, setHydrated] = useState(false);
  const [currentSession, setCurrentSession] = useState<Session | undefined>(undefined);
  useEffect(() => setHydrated(true), []);
  const q = useQuery({
    queryKey: ["coach-session"],
    queryFn: readSession,
    enabled: hydrated,
    retry: false,
    refetchOnWindowFocus: false,
  });
  useEffect(() => {
    if (q.data) setCurrentSession(q.data);
  }, [q.data]);
  const refresh = async () => {
    const session = await readSession();
    flushSync(() => {
      setCurrentSession(session);
      qc.setQueryData(["coach-session"], session);
    });
    if (session.user) qc.setQueryData(["me"], session.user);
    return session;
  };
  const setStage = (stage: AuthStage) => {
    const next: Session = {
      user: stage === "ready" ? (currentSession?.user ?? null) : null,
      stage,
      ...(currentSession?.mfa ? { mfa: currentSession.mfa } : {}),
    };
    setCurrentSession(next);
    qc.setQueryData(["coach-session"], next);
  };
  const signOut = async () => {
    await qc.cancelQueries();
    await api.logout();
    // Keep the mounted session observer; clearing its query detaches future updates.
    qc.removeQueries({ predicate: (query) => query.queryKey[0] !== "coach-session" });
    qc.setQueryData<Session>(["coach-session"], { user: null, stage: "login" });
    setCurrentSession({ user: null, stage: "login" });
  };
  return (
    <Context.Provider
      value={{
        session: currentSession,
        loading: !hydrated || (!currentSession && !q.isError),
        error: q.isError,
        refresh,
        setStage,
        signOut,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("SessionProvider required");
  return value;
}
