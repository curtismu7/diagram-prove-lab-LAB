import React, { useEffect, useRef } from "react";
import TopMenu from "../top-menu/TopMenu.jsx";

// Keep keyboard focus after the canonical sheet unmounts its tool buttons.
// The pinned dialog cannot restore an opener which is no longer connected.
export default function CompactTopMenu({ children, ...props }) {
  const root = useRef(null);
  useEffect(() => {
    const menu = () => root.current?.querySelector('[data-testid="menu-button"]');
    let opener = null;
    let dialog = null;
    let timer;
    const restore = (event) => {
      const button = event.target.closest?.(".sheet__tools button");
      if (!button || !root.current?.querySelector('[data-testid="menu-sheet"]')?.contains(button)) return;
      if (button.textContent !== "Talk track") {
        // Present, Reset and the release note close their opener without a floating panel.
        setTimeout(() => menu()?.focus({ preventScroll: true }), 0);
        return;
      }
      opener = button;
      dialog = null;
      // The panel focuses itself in a layout effect after this click's mutations.
      timer = setTimeout(() => {
        dialog = [...document.querySelectorAll('[role="dialog"][aria-label="Talk track"]')]
          .find((panel) => panel.contains(document.activeElement)) || null;
        if (!dialog) { opener = null; menu()?.focus({ preventScroll: true }); }
      }, 0);
    };
    const observer = new MutationObserver(() => {
      if (!opener || !dialog) return;
      if (!dialog.isConnected || !dialog.contains(document.activeElement)) {
        opener = null;
        dialog = null;
        menu()?.focus({ preventScroll: true });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", restore, true);
    return () => { clearTimeout(timer); observer.disconnect(); document.removeEventListener("click", restore, true); };
  }, []);
  return <span ref={root} className="compact-top-menu"><TopMenu {...props}>{children}</TopMenu></span>;
}
