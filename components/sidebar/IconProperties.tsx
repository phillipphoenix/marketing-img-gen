"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { IconElement } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { IconPicker } from "@/components/ui/icon-picker";
import { Trash2 } from "lucide-react";

// Helper to extract value from slider callback
const getSliderValue = (value: number | readonly number[]): number => {
  if (typeof value === "number") return value;
  return value[0];
};

interface IconPropertiesProps {
  element: IconElement;
}

export function IconProperties({ element }: IconPropertiesProps) {
  const updateElement = useEditorStore((state) => state.updateElement);
  const removeElement = useEditorStore((state) => state.removeElement);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Icon</h3>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => removeElement(element.id)}
          title="Delete"
        >
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>

      <Separator />

      {/* Icon picker */}
      <div className="space-y-2">
        <Label>Icon</Label>
        <IconPicker
          value={element.iconName}
          onChange={(iconName) => updateElement(element.id, { iconName })}
        />
      </div>

      <Separator />

      {/* Size */}
      <div className="space-y-2">
        <Label>Size</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.size]}
            onValueChange={(v) => updateElement(element.id, { size: getSliderValue(v) })}
            min={16}
            max={256}
            step={1}
            className="flex-1"
          />
          <Input
            type="number"
            value={element.size}
            onChange={(e) =>
              updateElement(element.id, { size: parseInt(e.target.value, 10) || 48 })
            }
            className="w-20"
          />
        </div>
      </div>

      {/* Stroke width */}
      <div className="space-y-2">
        <Label>Stroke Width</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.strokeWidth]}
            onValueChange={(v) => updateElement(element.id, { strokeWidth: getSliderValue(v) })}
            min={0.5}
            max={4}
            step={0.25}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.strokeWidth}
          </span>
        </div>
      </div>

      {/* Color */}
      <div className="space-y-2">
        <Label>Color</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={element.color}
            onChange={(e) => updateElement(element.id, { color: e.target.value })}
            className="w-10 h-10 rounded border border-border cursor-pointer"
          />
          <Input
            value={element.color}
            onChange={(e) => updateElement(element.id, { color: e.target.value })}
            className="flex-1"
          />
        </div>
      </div>

      <Separator />

      {/* Opacity */}
      <div className="space-y-2">
        <Label>Opacity</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.opacity * 100]}
            onValueChange={(v) => updateElement(element.id, { opacity: getSliderValue(v) / 100 })}
            min={0}
            max={100}
            step={1}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {Math.round(element.opacity * 100)}%
          </span>
        </div>
      </div>

      {/* Rotation */}
      <SliderWithInput
        label="Rotation"
        value={element.rotation}
        onChange={(v) => updateElement(element.id, { rotation: v })}
        min={-180}
        max={180}
        step={1}
        unit="°"
      />
    </div>
  );
}
