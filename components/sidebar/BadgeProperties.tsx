"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { BadgeElement, FontFamily, FontWeight } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { CornerRadiusControl } from "@/components/ui/corner-radius-control";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";

// Helper to extract value from slider callback
const getSliderValue = (value: number | readonly number[]): number => {
  if (typeof value === "number") return value;
  return value[0];
};

interface BadgePropertiesProps {
  element: BadgeElement;
}

const fontFamilies: { value: FontFamily; label: string }[] = [
  { value: "Inter", label: "Inter" },
  { value: "Libre Baskerville", label: "Libre Baskerville" },
  { value: "JetBrains Mono", label: "JetBrains Mono" },
];

const fontWeights: { value: FontWeight; label: string }[] = [
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semibold" },
  { value: 700, label: "Bold" },
];

export function BadgeProperties({ element }: BadgePropertiesProps) {
  const updateElement = useEditorStore((state) => state.updateElement);
  const removeElement = useEditorStore((state) => state.removeElement);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Badge</h3>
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

      {/* Badge text */}
      <div className="space-y-2">
        <Label>Text</Label>
        <Input
          value={element.text}
          onChange={(e) => updateElement(element.id, { text: e.target.value })}
          placeholder="Badge text..."
        />
      </div>

      <Separator />

      {/* Font family */}
      <div className="space-y-2">
        <Label>Font Family</Label>
        <Select
          value={element.fontFamily}
          onValueChange={(v) => v && updateElement(element.id, { fontFamily: v as FontFamily })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fontFamilies.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                <span style={{ fontFamily: value }}>{label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Font weight */}
      <div className="space-y-2">
        <Label>Weight</Label>
        <Select
          value={String(element.fontWeight)}
          onValueChange={(v) => v && updateElement(element.id, { fontWeight: parseInt(v, 10) as FontWeight })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fontWeights.map(({ value, label }) => (
              <SelectItem key={value} value={String(value)}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Font size */}
      <div className="space-y-2">
        <Label>Font Size</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.fontSize]}
            onValueChange={(v) => updateElement(element.id, { fontSize: getSliderValue(v) })}
            min={8}
            max={48}
            step={1}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.fontSize}px
          </span>
        </div>
      </div>

      <Separator />

      {/* Colors */}
      <div className="space-y-2">
        <Label>Text Color</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={element.textColor}
            onChange={(e) => updateElement(element.id, { textColor: e.target.value })}
            className="w-10 h-10 rounded border border-border cursor-pointer"
          />
          <Input
            value={element.textColor}
            onChange={(e) => updateElement(element.id, { textColor: e.target.value })}
            className="flex-1"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Background Color</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={element.backgroundColor}
            onChange={(e) => updateElement(element.id, { backgroundColor: e.target.value })}
            className="w-10 h-10 rounded border border-border cursor-pointer"
          />
          <Input
            value={element.backgroundColor}
            onChange={(e) => updateElement(element.id, { backgroundColor: e.target.value })}
            className="flex-1"
          />
        </div>
      </div>

      <Separator />

      {/* Padding */}
      <div className="space-y-2">
        <Label>Horizontal Padding</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.paddingX]}
            onValueChange={(v) => updateElement(element.id, { paddingX: getSliderValue(v) })}
            min={4}
            max={48}
            step={1}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.paddingX}px
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Vertical Padding</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.paddingY]}
            onValueChange={(v) => updateElement(element.id, { paddingY: getSliderValue(v) })}
            min={2}
            max={24}
            step={1}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.paddingY}px
          </span>
        </div>
      </div>

      {/* Corner radius */}
      <CornerRadiusControl
        value={element.cornerRadius}
        onChange={(v) => updateElement(element.id, { cornerRadius: v })}
        max={24}
      />

      <Separator />

      {/* Border */}
      <div className="space-y-2">
        <Label>Border Width</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.borderWidth]}
            onValueChange={(v) => updateElement(element.id, { borderWidth: getSliderValue(v) })}
            min={0}
            max={8}
            step={1}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.borderWidth}px
          </span>
        </div>
      </div>

      {element.borderWidth > 0 && (
        <div className="space-y-2">
          <Label>Border Color</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={element.borderColor}
              onChange={(e) => updateElement(element.id, { borderColor: e.target.value })}
              className="w-10 h-10 rounded border border-border cursor-pointer"
            />
            <Input
              value={element.borderColor}
              onChange={(e) => updateElement(element.id, { borderColor: e.target.value })}
              className="flex-1"
            />
          </div>
        </div>
      )}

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
