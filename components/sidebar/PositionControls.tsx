"use client";

import { useEditorStore, useSelectedElement } from "@/lib/store/editor-store";
import type { PositionAnchor } from "@/lib/store/types";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { SliderWithInput } from "@/components/ui/slider-with-input";

const positions: { anchor: PositionAnchor; label: string }[] = [
  { anchor: "top-left", label: "TL" },
  { anchor: "top-center", label: "TC" },
  { anchor: "top-right", label: "TR" },
  { anchor: "middle-left", label: "ML" },
  { anchor: "middle-center", label: "MC" },
  { anchor: "middle-right", label: "MR" },
  { anchor: "bottom-left", label: "BL" },
  { anchor: "bottom-center", label: "BC" },
  { anchor: "bottom-right", label: "BR" },
];

export function PositionControls() {
  const selectedElement = useSelectedElement();
  const positionElement = useEditorStore((state) => state.positionElement);
  const positionPadding = useEditorStore((state) => state.positionPadding);
  const setPositionPadding = useEditorStore((state) => state.setPositionPadding);

  if (!selectedElement) return null;

  return (
    <div className="space-y-3">
      <Label>Quick Position</Label>
      <SliderWithInput
        label="Padding"
        value={positionPadding}
        onChange={setPositionPadding}
        min={-100}
        max={100}
        step={1}
        unit="px"
      />
      <div className="grid grid-cols-3 gap-1 w-fit">
        {positions.map(({ anchor, label }) => (
          <button
            key={anchor}
            type="button"
            onClick={() => positionElement(selectedElement.id, anchor, positionPadding)}
            className={cn(
              "w-8 h-8 rounded border border-border text-xs font-medium",
              "hover:bg-accent hover:text-accent-foreground",
              "transition-colors"
            )}
            title={anchor}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
