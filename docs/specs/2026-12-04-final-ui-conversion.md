# Diagram Prove final-UI conversion

**Status:** draft · **Owner:** curtismu7 · **Tier:** 2 (Tool used by colleagues)

## Goal

Convert the existing offline diagram studio and public embed to the final standard at AI-DEMO-Standalone `da1b968c1eb3b4824cc2a685fb261a6a5669a052`, preserving diagram data, authoring, exports, presentation and in-memory embed behavior. Excluded shared `#865/#868/#874/#887` are not imported.

## Acceptance criteria

1. Existing shared payloads compare with the immutable snapshot; differing historical files are re-vendored whole and pins regenerated. Canonical D7 controls, tests and docs are vendored unchanged, never locally edited. `npm test`, build and pin/CSS gates pass on Node 26.
2. The canonical TopMenu supplies a single shell row and phone sheet: one View menu, diagram navigation, Shelf/Verify, Present, Talk Track, Help, About and Reset. Header height stays at most 64px at desktop and 375/600/900px; keyboard and long-title checks pass.
3. Mock is the only mode and says exactly what runs locally or hosted. Real remains refused with no outbound path. Modal, no-banner, reset, Host/origin checks, `MOCK_ONLY` refusals and embed framing are covered by existing tests.
4. A thin lab adapter uses canonical `useRunStepper`/`StepperBar` with one stable synthetic hop per diagram edge. Studio and Embed retain forward/backward, play/pause/resume/replay, speeds, captions, active step, current diagram fit and highlighted exported image. D7 Reset and header Reset each stop and restore the opened/saved layout exactly once.
5. Presenter keys and embed URL compatibility are retained, including `slow/normal/fast` aliases, default/invalid speed, autoplay after the run exists, theme, panel, unknown/deep-linked diagrams and no embed browser-storage writes. Self-contained exported HTML is unchanged.
6. Lab-owned CSS uses tokens and neutral selection, full-border notices and readable text. Every lab-filled diagram state is checked in light/dark themes. Desktop, compact, 375px, Large-text, long-name, loading/error and approximately 300×200 embed screenshots are inspected. Production E2E covers zero unexpected outbound and console errors.
7. The conversion record maps evidence to each criterion. An independent exact-head review approves, then one unmerged draft PR is published under `curtismu7` and fresh CI is reported, including any actual failures. Owner visual acceptance and explicit merge authorization remain required.

## Unhappy paths

- Empty/missing/unreachable diagram and empty edge list: show an inert error or disabled walkthrough; retain a working studio link.
- Switching diagrams mid-run or a pending timer: reset run identity and canceled timers; never select an out-of-range arrow.
- Repeated Reset: one layout restoration and refit per activation; edits and dirty/saved semantics survive.
- Unknown/invalid/repeated URL parameters and reduced motion: preserve documented defaults without navigation loops or storage.
- Long labels, narrow embed, unavailable shelf/health API: no header overflow, clipped controls, false verification or unsafe unframeable responses.

## Out of scope

No shared-source edit, tenant/Real path, agent run, Story overlay, airline vertical, recorder, server/API contract rewrite, exported-HTML redesign, merge, deployment, container rebuild or submodule pin. Open #31 changes only the CI standard-check script and is preserved rather than merged or overwritten.

## Protected / must not break

Diagram-studio/1 data and Canvas interactions; local/unsaved edits, undo/redo/Tidy, CRUD and import/export; offline guarantees and inert text; loopback Host/same-origin/body-limit/security checks; Mock-only write refusal; presenter and Talk Track focus; small-frame and zero-storage embed guarantees.

## Verification plan

Baseline and regression-first tests for the adapter and migration; all core/server/web/package suites; production build and E2E with inspected Chromium screenshots; exact canonical hashes, pins, CSS/UI patterns, doctor/content-pack/shelf and security checks. Independent reviewer gets the complete diff and exact SHA. Nothing deploys or merges without the owner’s explicit instruction in this conversation.
