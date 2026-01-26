"use client";

import { Rect } from "react-konva";
import { useEditorStore } from "@/lib/store/editor-store";
import type { GradientDirection } from "@/lib/store/types";

// Convert gradient direction to Konva linear gradient coordinates
function getGradientCoordinates(
  direction: GradientDirection,
  width: number,
  height: number
): { x1: number; y1: number; x2: number; y2: number } {
  switch (direction) {
    case "to-top":
      return { x1: 0, y1: height, x2: 0, y2: 0 };
    case "to-top-right":
      return { x1: 0, y1: height, x2: width, y2: 0 };
    case "to-right":
      return { x1: 0, y1: 0, x2: width, y2: 0 };
    case "to-bottom-right":
      return { x1: 0, y1: 0, x2: width, y2: height };
    case "to-bottom":
      return { x1: 0, y1: 0, x2: 0, y2: height };
    case "to-bottom-left":
      return { x1: width, y1: 0, x2: 0, y2: height };
    case "to-left":
      return { x1: width, y1: 0, x2: 0, y2: 0 };
    case "to-top-left":
      return { x1: width, y1: height, x2: 0, y2: 0 };
  }
}

export function CanvasBackground() {
  // Use separate selectors for width and height to ensure re-render when dimensions change
  const width = useEditorStore((state) => state.canvas.width);
  const height = useEditorStore((state) => state.canvas.height);
  const background = useEditorStore((state) => state.background);
  const { type, color, gradient, cornerRadius } = background;

  if (type === "solid") {
    return (
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={color}
        cornerRadius={cornerRadius}
        listening={false}
      />
    );
  }

  // Gradient background
  const coords = getGradientCoordinates(gradient.direction, width, height);

  return (
    <Rect
      x={0}
      y={0}
      width={width}
      height={height}
      cornerRadius={cornerRadius}
      fillLinearGradientStartPoint={{ x: coords.x1, y: coords.y1 }}
      fillLinearGradientEndPoint={{ x: coords.x2, y: coords.y2 }}
      fillLinearGradientColorStops={[0, gradient.from, 1, gradient.to]}
      listening={false}
    />
  );
}
