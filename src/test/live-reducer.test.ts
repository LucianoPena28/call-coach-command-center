import { describe, expect, it } from "vitest";
import { initialLiveState, reduceLive } from "@/lib/coach/live-reducer";

const start = reduceLive(initialLiveState, {
  type: "CALL_START",
  interaction_id: "abc",
  started_at: 100,
  checklist: [{ id: "a", label: "A", done: false }],
});

describe("live stream reducer", () => {
  it("ignores call-scoped events when no call is active", () => {
    const s = reduceLive(initialLiveState, { type: "MUTE_STATE", muted: true });
    expect(s.activeCall).toBeNull();
  });

  it("keeps only the 5 newest nudges, newest first", () => {
    let s = start;
    for (let i = 0; i < 7; i++) {
      s = reduceLive(s, {
        type: "TRANSCRIPT",
        entry: { ts: i, channel: 0, speaker: "Agent", text: "x" },
        nudges: [`n${i}`],
      });
    }
    expect(s.nudges).toEqual(["n6", "n5", "n4", "n3", "n2"]);
    expect(s.activeCall?.transcript).toHaveLength(7);
  });

  it("clears the active call on CALL_END and records the result", () => {
    const s = reduceLive(start, {
      type: "CALL_END",
      interaction_id: "abc",
      qa_score: 88,
      duration_sec: 910,
    });
    expect(s.activeCall).toBeNull();
    expect(s.lastCallEnd?.qa_score).toBe(88);
  });
});
