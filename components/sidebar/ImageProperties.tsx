"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useEditorStore } from "@/lib/store/editor-store";
import type { ImageElement } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SliderWithInput } from "@/components/ui/slider-with-input";
import { CornerRadiusControl } from "@/components/ui/corner-radius-control";
import { Crop, Trash2, Link, Unlink } from "lucide-react";

interface ImagePropertiesProps {
  element: ImageElement;
  onCropClick: () => void;
}

export function ImageProperties({ element, onCropClick }: ImagePropertiesProps) {
  const updateElement = useEditorStore((state) => state.updateElement);
  const removeElement = useEditorStore((state) => state.removeElement);
  const set3DRotation = useEditorStore((state) => state.set3DRotation);
  const setImageCornerRadius = useEditorStore((state) => state.setImageCornerRadius);

  const [linkDimensions, setLinkDimensions] = useState(true);
  // Store the aspect ratio when linking is enabled to prevent drift from rounding
  const aspectRatioRef = useRef(element.width / element.height);

  // Update aspect ratio when element changes (e.g., different element selected) or when unlinking
  useEffect(() => {
    if (element.width > 0 && element.height > 0) {
      aspectRatioRef.current = element.width / element.height;
    }
  }, [element.id]); // Only update when selecting a different element

  const getValue = (value: number | readonly number[]): number =>
    typeof value === "number" ? value : value[0];

  const handleLinkToggle = () => {
    if (!linkDimensions) {
      // When enabling link, capture current aspect ratio
      aspectRatioRef.current = element.width / element.height;
    }
    setLinkDimensions(!linkDimensions);
  };

  const handleWidthChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newWidth = parseInt(e.target.value, 10) || 0;
      if (linkDimensions) {
        updateElement(element.id, {
          width: newWidth,
          height: Math.round(newWidth / aspectRatioRef.current),
        });
      } else {
        updateElement(element.id, { width: newWidth });
      }
    },
    [element.id, linkDimensions, updateElement]
  );

  const handleHeightChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newHeight = parseInt(e.target.value, 10) || 0;
      if (linkDimensions) {
        updateElement(element.id, {
          width: Math.round(newHeight * aspectRatioRef.current),
          height: newHeight,
        });
      } else {
        updateElement(element.id, { height: newHeight });
      }
    },
    [element.id, linkDimensions, updateElement]
  );

  const handleCornerRadiusChange = (value: number | [number, number, number, number]) => {
    setImageCornerRadius(element.id, value);
  };

  const handleRotateXChange = (value: number | readonly number[]) => {
    set3DRotation(element.id, getValue(value), element.rotateY);
  };

  const handleRotateYChange = (value: number | readonly number[]) => {
    set3DRotation(element.id, element.rotateX, getValue(value));
  };

  const handleOpacityChange = (value: number | readonly number[]) => {
    updateElement(element.id, { opacity: getValue(value) / 100 });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Image</h3>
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

      {/* Crop button */}
      <Button variant="outline" size="sm" onClick={onCropClick} className="w-full">
        <Crop className="w-4 h-4 mr-2" />
        Crop Image
      </Button>

      <Separator />

      {/* Opacity */}
      <div className="space-y-2">
        <Label>Opacity</Label>
        <div className="flex items-center gap-4">
          <Slider
            value={[element.opacity * 100]}
            onValueChange={handleOpacityChange}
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

      {/* Corner Radius */}
      <CornerRadiusControl
        value={element.cornerRadius}
        onChange={handleCornerRadiusChange}
        max={Math.max(1, Math.min(element.width, element.height) / 2) || 100}
      />

      <Separator />

      {/* 3D Rotation */}
      <div className="space-y-2">
        <Label>3D Rotation</Label>

        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Rotate X</span>
            <div className="flex items-center gap-4">
              <Slider
                value={[element.rotateX]}
                onValueChange={handleRotateXChange}
                min={-45}
                max={45}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-sm text-muted-foreground text-right">
                {element.rotateX}°
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs text-muted-foreground">Rotate Y</span>
            <div className="flex items-center gap-4">
              <Slider
                value={[element.rotateY]}
                onValueChange={handleRotateYChange}
                min={-45}
                max={45}
                step={1}
                className="flex-1"
              />
              <span className="w-12 text-sm text-muted-foreground text-right">
                {element.rotateY}°
              </span>
            </div>
          </div>

          {(element.rotateX !== 0 || element.rotateY !== 0) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => set3DRotation(element.id, 0, 0)}
              className="w-full"
            >
              Reset 3D Rotation
            </Button>
          )}
        </div>
      </div>

      <Separator />

      {/* Size info */}
      <div className="space-y-2">
        <Label>Size</Label>
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <span className="text-xs text-muted-foreground">Width</span>
            <Input
              type="number"
              value={Math.round(element.width)}
              onChange={handleWidthChange}
            />
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleLinkToggle}
            title={linkDimensions ? "Unlink dimensions" : "Link dimensions"}
            className="shrink-0 mb-0.5"
          >
            {linkDimensions ? (
              <Link className="w-4 h-4" />
            ) : (
              <Unlink className="w-4 h-4 text-muted-foreground" />
            )}
          </Button>
          <div className="flex-1 space-y-1">
            <span className="text-xs text-muted-foreground">Height</span>
            <Input
              type="number"
              value={Math.round(element.height)}
              onChange={handleHeightChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
