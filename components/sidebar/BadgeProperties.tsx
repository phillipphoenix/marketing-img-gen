"use client";

import { useEditorStore } from "@/lib/store/editor-store";
import type { BadgeElement, BadgeContentType, FontFamily, FontWeight } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { CornerRadiusControl } from "@/components/ui/corner-radius-control";
import { IconPicker } from "@/components/ui/icon-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Type, Sparkles, LayoutList, AlignLeft, AlignRight } from "lucide-react";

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

  const contentType = element.contentType || "text";
  const hasIcon = contentType === "icon" || contentType === "icon-text";
  const hasText = contentType === "text" || contentType === "icon-text";

  const handleContentTypeChange = (value: string | null) => {
    if (value) {
      const updates: Partial<BadgeElement> = {
        contentType: value as BadgeContentType,
      };
      // Set default icon if switching to icon mode and no icon set
      if ((value === "icon" || value === "icon-text") && !element.iconName) {
        updates.iconName = "Star";
        updates.iconSize = element.fontSize;
      }
      updateElement(element.id, updates);
    }
  };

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

      {/* Content type toggle */}
      <div className="space-y-2">
        <Label>Content Type</Label>
        <ToggleGroup
          value={[contentType]}
          onValueChange={(v) => handleContentTypeChange(v[0] ?? null)}
        >
          <ToggleGroupItem value="text" title="Text only">
            <Type className="w-4 h-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="icon" title="Icon only">
            <Sparkles className="w-4 h-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="icon-text" title="Icon and text">
            <LayoutList className="w-4 h-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Icon picker (when content type includes icon) */}
      {hasIcon && (
        <>
          <div className="space-y-2">
            <Label>Icon</Label>
            <IconPicker
              value={element.iconName || "Star"}
              onChange={(iconName) => updateElement(element.id, { iconName })}
            />
          </div>

          {/* Icon size */}
          <div className="space-y-2">
            <Label>Icon Size</Label>
            <div className="flex items-center gap-4">
              <Slider
                value={[element.iconSize || element.fontSize]}
                onValueChange={(v) => updateElement(element.id, { iconSize: getSliderValue(v) })}
                min={8}
                max={48}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-sm text-muted-foreground text-right">
                {element.iconSize || element.fontSize}px
              </span>
            </div>
          </div>
        </>
      )}

      {/* Icon+text specific controls */}
      {contentType === "icon-text" && (
        <>
          {/* Icon position */}
          <div className="space-y-2">
            <Label>Icon Position</Label>
            <ToggleGroup
              value={[element.iconPosition || "left"]}
              onValueChange={(v) => v[0] && updateElement(element.id, { iconPosition: v[0] as "left" | "right" })}
            >
              <ToggleGroupItem value="left" title="Icon on left">
                <AlignLeft className="w-4 h-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="right" title="Icon on right">
                <AlignRight className="w-4 h-4" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {/* Icon gap */}
          <div className="space-y-2">
            <Label>Icon Gap</Label>
            <div className="flex items-center gap-4">
              <Slider
                value={[element.iconGap || 6]}
                onValueChange={(v) => updateElement(element.id, { iconGap: getSliderValue(v) })}
                min={0}
                max={24}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-sm text-muted-foreground text-right">
                {element.iconGap || 6}px
              </span>
            </div>
          </div>
        </>
      )}

      {hasIcon && <Separator />}

      {/* Badge text (when content type includes text) */}
      {hasText && (
        <>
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
        </>
      )}

      {/* Colors */}
      <div className="space-y-2">
        <Label>{hasText ? "Text/Icon Color" : "Icon Color"}</Label>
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
