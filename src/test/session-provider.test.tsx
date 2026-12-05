import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SessionProvider, useSession } from "@/components/coach/auth/SessionProvider";
import { api } from "@/lib/coach/api";
import { ApiError } from "@/lib/coach/http";
function Probe() {
  const { session, loading, signOut, refresh } = useSession();
  return (
    <>
      <output>{loading ? "loading" : session?.stage}</output>
      <button onClick={() => void signOut()}>out</button>
      <button onClick={() => void refresh()}>refresh</button>
    </>
  );
}
describe("session presentation lifecycle", () => {
  it("reads ready, clears protected data on logout, and returns to ready after verification", async () => {
    let signedIn = true;
    vi.spyOn(api, "me").mockImplementation(async () => {
      if (!signedIn) throw new ApiError(401, "not signed in");
      return { username: "test-account", role: "agent" };
    });
    vi.spyOn(api, "mfaStatus").mockRejectedValue(new ApiError(401, "not signed in"));
    vi.spyOn(api, "logout").mockImplementation(async () => {
      signedIn = false;
      return {};
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["private-calls"], [{ interaction_id: "private-test" }]);
    render(
      <QueryClientProvider client={qc}>
        <SessionProvider>
          <Probe />
        </SessionProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("ready"));
    fireEvent.click(screen.getByText("out"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("login"));
    expect(qc.getQueryData(["private-calls"])).toBeUndefined();
    signedIn = true;
    fireEvent.click(screen.getByText("refresh"));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("ready"));
    vi.restoreAllMocks();
  });
});
