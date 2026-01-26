"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type CornerRadiusMode = "all" | "sides" | "individual";

interface CornerRadiusControlProps {
  value: number | [number, number, number, number];
  onChange: (value: number | [number, number, number, number]) => void;
  max?: number;
  className?: string;
}

// Helper to normalize value to array format [TL, TR, BR, BL]
function toArray(value: number | [number, number, number, number]): [number, number, number, number] {
  if (typeof value === "number") {
    return [value, value, value, value];
  }
  return value;
}

// Helper to normalize array to single number if all values are equal
function normalize(arr: [number, number, number, number]): number | [number, number, number, number] {
  if (arr[0] === arr[1] && arr[1] === arr[2] && arr[2] === arr[3]) {
    return arr[0];
  }
  return arr;
}

export function CornerRadiusControl({
  value,
  onChange,
  max = 100,
  className,
}: CornerRadiusControlProps) {
  const [mode, setMode] = React.useState<CornerRadiusMode>(() => {
    if (typeof value === "number") return "all";
    const [tl, tr, br, bl] = value;
    if (tl === tr && tr === br && br === bl) return "all";
    // Check if it looks like "sides" mode (top=TL+TR, right=TR+BR, etc.)
    if (tl === tr && br === bl) return "sides";
    return "individual";
  });

  const arr = toArray(value);
  const [tl, tr, br, bl] = arr;
  const allValue = typeof value === "number" ? value : arr[0];

  const handleModeChange = (v: string[]) => {
    if (v[0]) {
      setMode(v[0] as CornerRadiusMode);
    }
  };

  const handleAllChange = (v: number | readonly number[]) => {
    const val = typeof v === "number" ? v : v[0];
    onChange(val);
  };

  const handleSideChange = (side: "top" | "right" | "bottom" | "left", val: number) => {
    const newArr: [number, number, number, number] = [...arr];
    switch (side) {
      case "top":
        newArr[0] = val; // TL
        newArr[1] = val; // TR
        break;
      case "right":
        newArr[1] = val; // TR
        newArr[2] = val; // BR
        break;
      case "bottom":
        newArr[2] = val; // BR
        newArr[3] = val; // BL
        break;
      case "left":
        newArr[3] = val; // BL
        newArr[0] = val; // TL
        break;
    }
    onChange(normalize(newArr));
  };

  const handleCornerChange = (corner: 0 | 1 | 2 | 3, val: number) => {
    const newArr: [number, number, number, number] = [...arr];
    newArr[corner] = val;
    onChange(normalize(newArr));
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <Label>Corner Radius</Label>
        <ToggleGroup
          value={[mode]}
          onValueChange={handleModeChange}
          className="h-7"
        >
          <ToggleGroupItem value="all" className="text-xs px-2 h-6" title="All corners">
            All
          </ToggleGroupItem>
          <ToggleGroupItem value="sides" className="text-xs px-2 h-6" title="By side">
            Sides
          </ToggleGroupItem>
          <ToggleGroupItem value="individual" className="text-xs px-2 h-6" title="Individual corners">
            Each
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {mode === "all" && (
        <div className="flex items-center gap-3">
          <Slider
            value={[allValue]}
            onValueChange={handleAllChange}
            min={0}
            max={max}
            step={1}
            className="flex-1"
          />
          <Input
            type="number"
            value={allValue}
            onChange={(e) => onChange(parseInt(e.target.value, 10) || 0)}
            min={0}
            max={max}
            className="w-16 text-right"
          />
          <span className="text-sm text-muted-foreground w-6">px</span>
        </div>
      )}

      {mode === "sides" && (
        <div className="grid grid-cols-2 gap-2">
          {/* Top */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Top</span>
            <Input
              type="number"
              value={tl}
              onChange={(e) => handleSideChange("top", parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* Right */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Right</span>
            <Input
              type="number"
              value={tr}
              onChange={(e) => handleSideChange("right", parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* Bottom */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Bottom</span>
            <Input
              type="number"
              value={br}
              onChange={(e) => handleSideChange("bottom", parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* Left */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Left</span>
            <Input
              type="number"
              value={bl}
              onChange={(e) => handleSideChange("left", parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
        </div>
      )}

      {mode === "individual" && (
        <div className="grid grid-cols-2 gap-2">
          {/* TL */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Top Left</span>
            <Input
              type="number"
              value={tl}
              onChange={(e) => handleCornerChange(0, parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* TR */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Top Right</span>
            <Input
              type="number"
              value={tr}
              onChange={(e) => handleCornerChange(1, parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* BL */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Bottom Left</span>
            <Input
              type="number"
              value={bl}
              onChange={(e) => handleCornerChange(3, parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
          {/* BR */}
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Bottom Right</span>
            <Input
              type="number"
              value={br}
              onChange={(e) => handleCornerChange(2, parseInt(e.target.value, 10) || 0)}
              min={0}
              max={max}
            />
          </div>
        </div>
      )}
    </div>
  );
}
