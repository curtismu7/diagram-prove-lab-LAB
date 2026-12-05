import React from "react";
import ShelfLink from "./ShelfLink.jsx";
import VerifyMark from "./VerifyMark.jsx";

// One TopMenu children slot: visible as desktop navigation and repeated by the
// canonical component only while its phone sheet is open.
export function shellNavigation() {
  return <nav className="shell-bar__nav" aria-label="Studio and evidence">
    <a className="studio-link" href="#main" aria-current="page">Diagram studio</a>
    <span className="shell-sheet-extras">
      <ShelfLink path="api/shelf" className="tbtn" />
      <VerifyMark id="diagram-prove-lab" path="api/shelf" />
    </span>
  </nav>;
}
