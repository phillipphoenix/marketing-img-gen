"use client";

import { useState } from "react";
import { useEditorStore } from "@/lib/store/editor-store";
import { canvasPresets, type CanvasPreset } from "@/lib/store/canvas-presets";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

export function CanvasSizeSelector() {
  const canvas = useEditorStore((state) => state.canvas);
  const setCanvasSize = useEditorStore((state) => state.setCanvasSize);

  const [customWidth, setCustomWidth] = useState(String(canvas.width));
  const [customHeight, setCustomHeight] = useState(String(canvas.height));
  const [customOpen, setCustomOpen] = useState(false);

  const handlePresetChange = (value: string | null) => {
    if (!value) return;

    if (value === "custom") {
      setCustomOpen(true);
      return;
    }

    const preset = canvasPresets.find((p) => p.name === value);
    if (preset) {
      setCanvasSize(preset.width, preset.height, preset.name);
    }
  };

  const handleCustomApply = () => {
    const width = parseInt(customWidth, 10);
    const height = parseInt(customHeight, 10);

    if (width > 0 && height > 0 && width <= 4096 && height <= 4096) {
      setCanvasSize(width, height, "Custom");
      setCustomOpen(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={canvas.presetName} onValueChange={handlePresetChange}>
        <SelectTrigger className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {canvasPresets.map((preset) => (
            <SelectItem key={preset.name} value={preset.name}>
              {preset.name}
            </SelectItem>
          ))}
          <SelectItem value="custom">Custom...</SelectItem>
        </SelectContent>
      </Select>

      <Popover open={customOpen} onOpenChange={setCustomOpen}>
        <PopoverTrigger />
        <PopoverContent className="w-64">
          <div className="grid gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">Custom Size</h4>
              <p className="text-sm text-muted-foreground">
                Set a custom canvas size (max 4096px)
              </p>
            </div>
            <div className="grid gap-3">
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="width">Width</Label>
                <Input
                  id="width"
                  type="number"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(e.target.value)}
                  className="col-span-2"
                  min={1}
                  max={4096}
                />
              </div>
              <div className="grid grid-cols-3 items-center gap-4">
                <Label htmlFor="height">Height</Label>
                <Input
                  id="height"
                  type="number"
                  value={customHeight}
                  onChange={(e) => setCustomHeight(e.target.value)}
                  className="col-span-2"
                  min={1}
                  max={4096}
                />
              </div>
            </div>
            <Button onClick={handleCustomApply}>Apply</Button>
          </div>
        </PopoverContent>
      </Popover>

      <span className="text-sm text-muted-foreground">
        {canvas.width} × {canvas.height}
      </span>
    </div>
  );
}
