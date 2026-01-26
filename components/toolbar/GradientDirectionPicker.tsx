"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { GradientDirection } from "@/lib/store/types";
import { cn } from "@/lib/utils";

const directions: { value: GradientDirection; angle: number }[] = [
  { value: "to-top-left", angle: 315 },
  { value: "to-top", angle: 0 },
  { value: "to-top-right", angle: 45 },
  { value: "to-left", angle: 270 },
  { value: "to-right", angle: 90 },
  { value: "to-bottom-left", angle: 225 },
  { value: "to-bottom", angle: 180 },
  { value: "to-bottom-right", angle: 135 },
];

export function GradientDirectionPicker() {
  const gradient = useEditorStore((state) => state.background.gradient);
  const setGradientDirection = useEditorStore(
    (state) => state.setGradientDirection
  );

  return (
    <div className="grid grid-cols-3 gap-1 w-fit">
      {/* Row 1: top-left, top, top-right */}
      {directions.slice(0, 3).map((dir) => (
        <DirectionButton
          key={dir.value}
          direction={dir.value}
          angle={dir.angle}
          isSelected={gradient.direction === dir.value}
          onClick={() => setGradientDirection(dir.value)}
        />
      ))}

      {/* Row 2: left, center placeholder, right */}
      <DirectionButton
        direction="to-left"
        angle={270}
        isSelected={gradient.direction === "to-left"}
        onClick={() => setGradientDirection("to-left")}
      />
      <div className="w-8 h-8" /> {/* Empty center */}
      <DirectionButton
        direction="to-right"
        angle={90}
        isSelected={gradient.direction === "to-right"}
        onClick={() => setGradientDirection("to-right")}
      />

      {/* Row 3: bottom-left, bottom, bottom-right */}
      {directions.slice(5).map((dir) => (
        <DirectionButton
          key={dir.value}
          direction={dir.value}
          angle={dir.angle}
          isSelected={gradient.direction === dir.value}
          onClick={() => setGradientDirection(dir.value)}
        />
      ))}
    </div>
  );
}

interface DirectionButtonProps {
  direction: GradientDirection;
  angle: number;
  isSelected: boolean;
  onClick: () => void;
}

function DirectionButton({
  direction,
  angle,
  isSelected,
  onClick,
}: DirectionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-8 h-8 rounded border flex items-center justify-center transition-colors",
        isSelected
          ? "border-primary bg-primary/10"
          : "border-border hover:border-primary/50"
      )}
      title={direction}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <path
          d="M8 3L8 13M8 3L5 6M8 3L11 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </button>
  );
}
