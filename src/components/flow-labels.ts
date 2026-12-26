import type { AriaLabelConfig } from "@xyflow/react";
import { tr } from "../i18n";

/** What a screen reader says in a node graph. */
export const flowLabels = (): Partial<AriaLabelConfig> => ({
  "node.a11yDescription.default": tr(
    "Press Enter or Space to select a node. Press Delete to remove it and Escape to cancel.",
  ),
  "node.a11yDescription.keyboardDisabled": tr(
    "Press Enter or Space to select a node. You can then use the arrow keys to move the node around. Press Delete to remove it and Escape to cancel.",
  ),
  "node.a11yDescription.ariaLiveMessage": ({ direction, x, y }) =>
    tr("Moved the selected node {way}. New position: {x}, {y}", {
      way: tr(direction),
      x,
      y,
    }),
  "edge.a11yDescription.default": tr(
    "Press Enter or Space to select a wire. Press Delete to remove it or Escape to cancel.",
  ),
  "controls.ariaLabel": tr("Graph controls"),
  "controls.zoomIn.ariaLabel": tr("Zoom in"),
  "controls.zoomOut.ariaLabel": tr("Zoom out"),
  "controls.fitView.ariaLabel": tr("Fit view"),
  "controls.interactive.ariaLabel": tr("Lock or unlock the graph"),
});
