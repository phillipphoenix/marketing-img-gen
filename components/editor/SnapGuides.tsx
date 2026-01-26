"use client";

import { Line } from "react-konva";
import { useEditorStore } from "@/lib/store/editor-store";

interface SnapGuidesProps {
  showVertical: boolean;
  showHorizontal: boolean;
}

export function SnapGuides({ showVertical, showHorizontal }: SnapGuidesProps) {
  const width = useEditorStore((state) => state.canvas.width);
  const height = useEditorStore((state) => state.canvas.height);

  const guideColor = "#3b82f6"; // blue-500
  const strokeWidth = 1;
  const dash = [4, 4];

  return (
    <>
      {/* Vertical center line */}
      {showVertical && (
        <Line
          points={[width / 2, 0, width / 2, height]}
          stroke={guideColor}
          strokeWidth={strokeWidth}
          dash={dash}
          listening={false}
        />
      )}
      {/* Horizontal center line */}
      {showHorizontal && (
        <Line
          points={[0, height / 2, width, height / 2]}
          stroke={guideColor}
          strokeWidth={strokeWidth}
          dash={dash}
          listening={false}
        />
      )}
    </>
  );
}
