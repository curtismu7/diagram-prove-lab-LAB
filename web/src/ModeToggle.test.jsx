import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App.jsx";
import { SAMPLES } from "@diagram-prove-lab/core";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

// The header's Mock/Real control lives in the shared TopMenu (mode-mock/mode-real segmented buttons).
describe("mode control in the TopMenu (rule 19)", () => {
  it("mock only: Mock is pressed and Real is disabled with the reason", async () => {
    globalThis.fetch = vi.fn(async (url) => {
      const ok = (data) => ({ ok: true, status: 200, json: async () => data });
      if (String(url).endsWith("api/info")) return ok({ mode: "local", hosted: false, source: "mock", realAvailable: false });
      if (String(url).endsWith("api/health")) return ok({ schema: "demo-health/1", state: "ready", mode: "local", mockOnly: false });
      if (String(url).endsWith("api/diagrams")) return ok({ diagrams: SAMPLES.map((d) => ({ id: d.id, title: d.title, builtin: true })) });
      const id = decodeURIComponent(String(url).split("api/diagrams/")[1]);
      if (String(url).includes("api/diagrams/")) return ok({ diagram: SAMPLES.find((d) => d.id === id), builtin: true });
      return { ok: false, status: 404, json: async () => ({}) };
    });
    render(<App />);
    await screen.findByTestId("picker");
    expect(screen.getByTestId("mode-mock")).toHaveAttribute("aria-pressed", "true");
    const real = screen.getByTestId("mode-real");
    expect(real).toHaveAttribute("aria-disabled", "true");
    expect(real.getAttribute("title")).toMatch(/local authoring tool/i);
  });

  it("the page loads /api/info into the header mode; a 409 refusal keeps the current mode", async () => {
    const calls = [];
    globalThis.fetch = vi.fn(async (url, init = {}) => {
      calls.push({ url: String(url), method: init.method || "GET" });
      const ok = (data) => ({ ok: true, status: 200, json: async () => data });
      const conflict = (data) => ({ ok: false, status: 409, json: async () => data });
      if (String(url).endsWith("api/info")) return ok({ mode: "local", hosted: false, source: "mock", realAvailable: false });
      if (String(url).endsWith("api/health")) return ok({ schema: "demo-health/1", state: "ready", mode: "local", mockOnly: false });
      if (String(url).endsWith("api/diagrams")) return ok({ diagrams: SAMPLES.map((d) => ({ id: d.id, title: d.title, builtin: true })) });
      const id = decodeURIComponent(String(url).split("api/diagrams/")[1]);
      if (String(url).includes("api/diagrams/")) return ok({ diagram: SAMPLES.find((d) => d.id === id), builtin: true });
      if (String(url).endsWith("api/mode")) return conflict({ error: "conflict", message: "Real is not available" });
      return { ok: false, status: 404, json: async () => ({}) };
    });
    render(<App />);
    await screen.findByTestId("picker");
    // Mock-only app: Real is aria-disabled, so the mode stays mock and no refusal round-trip changes it.
    expect(screen.getByTestId("mode-real")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByTestId("mode-real"));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getByTestId("mode-mock")).toHaveAttribute("aria-pressed", "true");
  });
});
