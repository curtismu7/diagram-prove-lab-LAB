/// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { SAMPLES } from "@diagram-prove-lab/core";
import { embedSpeed, useDiagramStepper } from "./useDiagramStepper.js";

describe("the final-UI walkthrough adapter", () => {
  it("keeps the documented speed aliases while the shared bar uses multipliers", () => {
    expect(embedSpeed("slow")).toBe("0.5");
    expect(embedSpeed("normal")).toBe("1");
    expect(embedSpeed("fast")).toBe("2");
    expect(embedSpeed("warp")).toBeNull();
    expect(embedSpeed(null)).toBeNull();
  });

  it("runs each edge once, maps steps to edges, and resets the owner exactly once", () => {
    const onReset = vi.fn();
    const edges = SAMPLES.find((d) => d.id === "auth-code-pkce").edges;
    const { result } = renderHook(() => useDiagramStepper(edges, { onReset }));
    expect(result.current.selected).toBeNull();
    expect(result.current.speed).toBe("1");
    expect(result.current.counter).toBe("Step 0 of 6, not started");
    act(() => result.current.simulate());
    expect(result.current.selected).toBe(1);
    expect(result.current.counter).toBe("Step 1 of 6");
    act(() => result.current.next());
    expect(result.current.selected).toBe(2);
    act(() => result.current.prev());
    expect(result.current.selected).toBe(1);
    act(() => result.current.setSpeed("2"));
    expect(result.current.speed).toBe("2");
    act(() => result.current.reset());
    expect(result.current.selected).toBeNull();
    expect(result.current.selected).toBeNull();
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("Replay resumes automatic playback through the arrows instead of pausing on arrow one", async () => {
    vi.useFakeTimers();
    try {
      const edges = SAMPLES.find((d) => d.id === "auth-code-pkce").edges;
      const { result } = renderHook(() => useDiagramStepper(edges));
      const advance = async (ms) => { await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); };
      act(() => result.current.simulate());
      for (let i = 0; i < edges.length; i += 1) await advance(650);
      expect(result.current).toMatchObject({ selected: edges.length, paused: true, atStop: true });
      act(() => result.current.toggle());
      expect(result.current).toMatchObject({ selected: 1, playing: true, paused: false });
      await advance(650);
      expect(result.current.selected).toBeGreaterThan(1);
    } finally { vi.useRealTimers(); }
  });

  it("replays from the natural last-step boundary before its pause timer commits", () => {
    vi.useFakeTimers();
    try {
      const edges = SAMPLES.find((d) => d.id === "auth-code-pkce").edges;
      const { result } = renderHook(() => useDiagramStepper(edges));
      act(() => result.current.simulate());
      for (let i = 1; i < edges.length; i += 1) act(() => { vi.advanceTimersByTime(650); });
      expect(result.current).toMatchObject({ selected: edges.length, atStop: true });
      act(() => result.current.toggle());
      expect(result.current).toMatchObject({ selected: 1, playing: true, paused: false });
    } finally { vi.useRealTimers(); }
  });

  it("keeps playing through equivalent inline edge arrays", () => {
    const edges = SAMPLES.find((d) => d.id === "auth-code-pkce").edges;
    const onReset = vi.fn();
    const first = edges.slice();
    const { result, rerender } = renderHook(({ edges }) => useDiagramStepper(edges, { onReset }), { initialProps: { edges: first } });
    act(() => result.current.simulate());
    expect(result.current.selected).toBe(1);
    rerender({ edges: edges.slice() });
    expect(result.current.counter).toBe("Step 1 of 6");
    expect(result.current.selected).toBe(1);
    expect(onReset).not.toHaveBeenCalled();
  });

  it("supports an inert empty diagram and cancels the old run when the edge list changes", () => {
    const onReset = vi.fn();
    const { result, rerender } = renderHook(({ edges }) => useDiagramStepper(edges, { onReset }), { initialProps: { edges: [] } });
    expect(result.current.total).toBe(0);
    act(() => result.current.simulate());
    expect(result.current.selected).toBeNull();
    expect(onReset).not.toHaveBeenCalled();
    const edges = SAMPLES[0].edges;
    rerender({ edges });
    act(() => result.current.next());
    expect(result.current.selected).toBe(1);
    rerender({ edges: edges.slice(0, 1) });
    expect(result.current.selected).toBeNull();
    expect(result.current.total).toBe(1);
    expect(result.current.selected).toBeNull();
  });
});
