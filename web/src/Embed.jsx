import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { captions, moveNode, resetLayout } from "@diagram-prove-lab/core";
import * as api from "./api.js";
import Canvas from "./Canvas.jsx";
import StepLinks from "./StepLinks.jsx";
import WirePanel from "./WirePanel.jsx";
import { embedSpeed, useDiagramStepper } from "./useDiagramStepper.js";
import StepperBar from "./diagram-kit/controls/StepperBar.jsx";

// Embeddable view for a demo page's iframe: /?embed=1&d=<id>[&theme=dark|light][&autoplay=1][&panel=1][&speed=slow|normal|fast].
// Canvas plus the walkthrough controls only: no editing, saving, picker or browser storage. Boxes can still be dragged (in memory).
export default function Embed() {
  const q = useMemo(() => new URLSearchParams(window.location.search), []);
  const [diagram, setDiagram] = useState(null);
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState("");
  const [fitKey, setFitKey] = useState(0);
  const total = diagram ? diagram.edges.length : 0;
  const initialSpeed = embedSpeed(q.get("speed"));
  const st = useDiagramStepper(diagram?.edges || [], { initialSpeed, onReset: () => {
    setDiagram((d) => resetLayout(d, saved));
    setFitKey((k) => k + 1);
  } });

  useEffect(() => {
    const theme = q.get("theme");
    if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.embed = "1";
    return () => { delete document.documentElement.dataset.embed; };
  }, [q]);

  useEffect(() => {
    let live = true;
    (async () => {
      const why = (r, what) => (r.status === 0 ? "Cannot reach the studio server." : r.status === 404 ? "Diagram not found." : `Could not load ${what} (${r.status}).`);
      let id = q.get("d");
      if (!id) {
        const l = await api.listDiagrams();
        if (!live) return;
        if (!l.ok || !Array.isArray(l.data.diagrams)) return setError(l.ok ? "The studio returned something unexpected." : why(l, "the diagram list"));
        id = l.data.diagrams[0]?.id;
        if (!id) return setError("There are no diagrams to show.");
      }
      const r = await api.getDiagram(id);
      if (!live) return;
      if (!r.ok) return setError(why(r, "the diagram"));
      if (!r.data.diagram || !Array.isArray(r.data.diagram.nodes)) return setError("The studio returned something unexpected.");
      setDiagram(r.data.diagram); setSaved(r.data.diagram);
    })();
    return () => { live = false; };
  }, [q]);

  // Start only once the canonical hook has installed the loaded diagram's run.
  const started = useRef(false);
  useEffect(() => {
    if (diagram && total > 0 && st.hops.length === total && q.get("autoplay") === "1" && !started.current) { started.current = true; st.simulate(); }
  }, [diagram, total, st.hops, q, st.simulate]);

  const onMove = useCallback((id, x, y) => setDiagram((d) => moveNode(d, id, x, y)), []);
  const caps = useMemo(() => (diagram ? captions(diagram) : []), [diagram]);
  if (error) return <div className="embed"><p role="alert" className="msg msg--error" data-testid="embed-error">{error}</p><a className="small" href="/" target="_blank" rel="noopener noreferrer" data-testid="open-studio">Open the studio</a></div>;
  if (!diagram) return <p role="status" className="muted">Loading…</p>;

  const active = st.selected != null && diagram.steps ? diagram.steps.findIndex((s) => s.edges.includes(st.selected - 1)) : -1;

  return (
    <div className="embed" data-testid="embed">
      <StepperBar stepper={st} live extra={<a className="small embed-studio-link" href={`${import.meta.env.BASE_URL}${encodeURIComponent(diagram.id)}`} target="_blank" rel="noopener noreferrer" data-testid="open-studio">Open in studio</a>} />
      <p className="caption" data-testid="caption" aria-live="polite">{st.selected != null ? caps[st.selected - 1] : diagram.title}</p>
      <Canvas diagram={diagram} step={st.selected != null ? st.selected - 1 : -1} editing={false} onMove={onMove} fitKey={fitKey} selectedEdge={undefined} onConnect={() => {}} onSelect={() => {}} />
      {q.get("panel") === "1" && active >= 0 && (
        <section className="now" aria-label="Current step" data-testid="embed-panel">
          <h3>{active + 1}. {diagram.steps[active].title}</h3>
          <p>{diagram.steps[active].what}</p>
          <StepLinks step={diagram.steps[active]} testId="embed-links" />
          {diagram.steps[active].wire && <WirePanel wire={diagram.steps[active].wire} testId="embed-wire" />}
        </section>
      )}
    </div>
  );
}
