"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { TextElement, FontFamily, FontWeight, TextAlign } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Trash2, AlignLeft, AlignCenter, AlignRight } from "lucide-react";

// Helper to extract value from slider callback
const getSliderValue = (value: number | readonly number[]): number => {
  if (typeof value === "number") return value;
  return value[0];
};

interface TextPropertiesProps {
  element: TextElement;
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

export function TextProperties({ element }: TextPropertiesProps) {
  const updateElement = useEditorStore((state) => state.updateElement);
  const removeElement = useEditorStore((state) => state.removeElement);
  const updateTextContent = useEditorStore((state) => state.updateTextContent);
  const canvasWidth = useEditorStore((state) => state.canvas.width);

  const handleFontFamilyChange = (value: string | null) => {
    if (value) {
      updateElement(element.id, { fontFamily: value as FontFamily });
    }
  };

  const handleFontWeightChange = (value: string | null) => {
    if (value) {
      updateElement(element.id, { fontWeight: parseInt(value, 10) as FontWeight });
    }
  };

  const handleTextAlignChange = (value: string | null) => {
    if (value) {
      updateElement(element.id, { textAlign: value as TextAlign });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Text</h3>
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

      {/* Text content */}
      <div className="space-y-2">
        <Label>Content</Label>
        <Input
          value={element.text}
          onChange={(e) => updateTextContent(element.id, e.target.value)}
          placeholder="Enter text..."
        />
      </div>

      <Separator />

      {/* Font family */}
      <div className="space-y-2">
        <Label>Font Family</Label>
        <Select value={element.fontFamily} onValueChange={handleFontFamilyChange}>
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
          onValueChange={handleFontWeightChange}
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
        <Label>Size</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.fontSize]}
            onValueChange={(v) => updateElement(element.id, { fontSize: getSliderValue(v) })}
            min={8}
            max={200}
            step={1}
            className="flex-1"
          />
          <Input
            type="number"
            value={element.fontSize}
            onChange={(e) =>
              updateElement(element.id, { fontSize: parseInt(e.target.value, 10) || 16 })
            }
            className="w-20"
          />
        </div>
      </div>

      {/* Text color */}
      <div className="space-y-2">
        <Label>Color</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={element.fill}
            onChange={(e) => updateElement(element.id, { fill: e.target.value })}
            className="w-10 h-10 rounded border border-border cursor-pointer"
          />
          <Input
            value={element.fill}
            onChange={(e) => updateElement(element.id, { fill: e.target.value })}
            className="flex-1"
          />
        </div>
      </div>

      {/* Text alignment */}
      <div className="space-y-2">
        <Label>Alignment</Label>
        <ToggleGroup
          value={[element.textAlign]}
          onValueChange={(v) => handleTextAlignChange(v[0] ?? null)}
        >
          <ToggleGroupItem value="left" title="Align left">
            <AlignLeft className="w-4 h-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" title="Align center">
            <AlignCenter className="w-4 h-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" title="Align right">
            <AlignRight className="w-4 h-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <Separator />

      {/* Text box width */}
      <div className="space-y-2">
        <Label>Width</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.width || 200]}
            onValueChange={(v) => updateElement(element.id, { width: getSliderValue(v) })}
            min={50}
            max={canvasWidth}
            step={10}
            className="flex-1"
          />
          <Input
            type="number"
            value={Math.round(element.width || 200)}
            onChange={(e) =>
              updateElement(element.id, { width: Math.max(50, parseInt(e.target.value, 10) || 200) })
            }
            className="w-20"
          />
        </div>
      </div>

      <Separator />

      {/* Line height */}
      <div className="space-y-2">
        <Label>Line Height</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.lineHeight * 100]}
            onValueChange={(v) => updateElement(element.id, { lineHeight: getSliderValue(v) / 100 })}
            min={80}
            max={200}
            step={5}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.lineHeight.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Letter spacing */}
      <div className="space-y-2">
        <Label>Letter Spacing</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.letterSpacing]}
            onValueChange={(v) => updateElement(element.id, { letterSpacing: getSliderValue(v) })}
            min={-5}
            max={20}
            step={0.5}
            className="flex-1"
          />
          <span className="w-12 text-sm text-muted-foreground text-right">
            {element.letterSpacing}px
          </span>
        </div>
      </div>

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
