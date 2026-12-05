import { useCallback, useEffect, useMemo } from "react";
import { useRunStepper } from "./diagram-kit/controls/useRunStepper.js";

const EMBED_SPEEDS = { slow: "0.5", normal: "1", fast: "2" };

// Query-string compatibility belongs to the lab; the vendored controls keep their multiplier values.
export const embedSpeed = (value) => EMBED_SPEEDS[value] || null;

/** One canonical runnable hop per diagram edge. Edge content identifies a run,
    so equivalent inline arrays survive local renders while different same-length
    diagram edges still reset playback. Resetting the layout is the Reset button's
    job, not an incidental render effect. */
export function useDiagramStepper(edges = [], { initialSpeed = null, onReset = null } = {}) {
  const hops = useMemo(() => edges.map((edge, index) => ({ n: index + 1, edge, verdict: "allowed" })), [JSON.stringify(edges)]);
  const stepper = useRunStepper(hops, null, onReset);
  // StepperBar advertises Replay as soon as the last arrow renders. In the
  // interval before that run's pause timer commits, canonical toggle would
  // pause the old run instead; always start a fresh run at this boundary.
  const toggle = useCallback(() => {
    if (stepper.atStop && !stepper.paused) stepper.simulate();
    else stepper.toggle();
  }, [stepper.atStop, stepper.paused, stepper.simulate, stepper.toggle]);
  useEffect(() => {
    if (initialSpeed) stepper.setSpeed(initialSpeed);
  }, [initialSpeed, stepper.setSpeed]);
  return { ...stepper, toggle };
}
